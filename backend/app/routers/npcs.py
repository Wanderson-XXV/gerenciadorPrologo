"""NPCs router with full CRUD and relationship management"""
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional, List, Union
from uuid import UUID
from datetime import datetime
from math import ceil
import io

from app.database import get_db
from app.models import Pista, NPC, Local, Relacao, StatusNPC
from app.schemas.npc import (
    NPCCreate, NPCUpdate, NPCResponse, NPCListResponse,
    StatusNPCEnum, RelacaoCreate, RelacaoResponse
)
from app.config import get_settings
from app.services.import_export import export_npcs_to_markdown, import_npcs_from_markdown

router = APIRouter()
settings = get_settings()


def get_npc_or_404(db: Session, npc_id: UUID, include_deleted: bool = False) -> NPC:
    """Get an NPC by ID or raise 404"""
    query = db.query(NPC).filter(NPC.id == npc_id)
    if not include_deleted:
        query = query.filter(NPC.deleted_at.is_(None))
    npc = query.first()
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    return npc


def build_npc_response(npc: NPC) -> dict:
    """Build NPC response with relationships properly formatted"""
    response = {
        "id": npc.id,
        "nome": npc.nome,
        "papel": npc.papel,
        "status": npc.status,
        "conhecido": npc.conhecido,
        "importante": npc.importante,
        "idade_aparente": npc.idade_aparente,
        "descricao_curta": npc.descricao_curta,
        "aparencia": npc.aparencia,
        "personalidade": npc.personalidade,
        "motivacoes": npc.motivacoes,
        "segredos": npc.segredos,
        "tags": npc.tags or [],
        "imagens": npc.imagens or [],
        "notas_mestre": npc.notas_mestre,
        "links": npc.links or [],
        "created_at": npc.created_at,
        "updated_at": npc.updated_at,
        "deleted_at": npc.deleted_at,
        "pistas": npc.pistas,
        "locais": npc.locais,
        "relacoes": [
            {
                "id": r.id,
                "npc_destino_id": r.npc_destino_id,
                "npc_destino": r.npc_destino,
                "tipo_relacao": r.tipo_relacao,
                "sentimento": r.sentimento,
                "descricao": r.descricao,
                "created_at": r.created_at,
                "updated_at": r.updated_at,
            }
            for r in npc.relacoes_origem
        ]
    }
    return response


@router.get("", response_model=NPCListResponse)
async def list_npcs(
    db: Session = Depends(get_db),
    # Filters
    status: Optional[StatusNPCEnum] = None,
    papel: Optional[str] = None,
    conhecido: Optional[bool] = None,
    importante: Optional[bool] = None,
    tags: Optional[str] = Query(None, description="Comma-separated tags"),
    pista_id: Optional[UUID] = None,
    local_id: Optional[UUID] = None,
    search: Optional[str] = None,
    # Pagination
    page: int = Query(1, ge=1),
    limit: Union[int, str] = Query(100, description="Items per page. Use 'all' for all items"),
    include_deleted: bool = False,
):
    """
    List all NPCs with optional filters and flexible pagination.
    """
    # Handle 'all' limit
    if isinstance(limit, str) and limit.lower() == 'all':
        limit = settings.max_page_limit
    else:
        limit = min(int(limit), settings.max_page_limit)
    
    # Base query
    query = db.query(NPC)
    
    # Soft delete filter
    if not include_deleted:
        query = query.filter(NPC.deleted_at.is_(None))
    
    # Apply filters
    if status:
        query = query.filter(NPC.status == status.value)
    
    if papel:
        query = query.filter(NPC.papel.ilike(f"%{papel}%"))
    
    if conhecido is not None:
        query = query.filter(NPC.conhecido == conhecido)
    
    if importante is not None:
        query = query.filter(NPC.importante == importante)
    
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        for tag in tag_list:
            query = query.filter(NPC.tags.any(tag))
    
    if pista_id:
        query = query.filter(NPC.pistas.any(Pista.id == pista_id))
    
    if local_id:
        query = query.filter(NPC.locais.any(Local.id == local_id))
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                NPC.nome.ilike(search_term),
                NPC.descricao_curta.ilike(search_term),
                NPC.aparencia.ilike(search_term),
                NPC.personalidade.ilike(search_term),
                NPC.notas_mestre.ilike(search_term)
            )
        )
    
    # Count total
    total = query.count()
    
    # Order and paginate
    query = query.order_by(NPC.nome)
    offset = (page - 1) * limit
    npcs = query.offset(offset).limit(limit).all()
    
    # Calculate pages
    pages = ceil(total / limit) if limit > 0 else 0
    
    # Build response with relationships
    items = [build_npc_response(npc) for npc in npcs]
    
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
        "items": items
    }


@router.get("/{npc_id}", response_model=NPCResponse)
async def get_npc(
    npc_id: UUID,
    db: Session = Depends(get_db),
    include_deleted: bool = False,
):
    """Get a single NPC by ID with all relationships"""
    npc = get_npc_or_404(db, npc_id, include_deleted)
    return build_npc_response(npc)


@router.post("", response_model=NPCResponse, status_code=201)
async def create_npc(
    npc_data: NPCCreate,
    db: Session = Depends(get_db),
):
    """Create a new NPC"""
    # Create NPC instance
    npc_dict = npc_data.model_dump(exclude={'pista_ids', 'local_ids', 'links'})
    
    # Convert links to dict format
    if npc_data.links:
        npc_dict['links'] = [link.model_dump() for link in npc_data.links]
    else:
        npc_dict['links'] = []
    
    npc = NPC(**npc_dict)
    
    # Add Pistas if provided
    if npc_data.pista_ids:
        pistas = db.query(Pista).filter(
            Pista.id.in_(npc_data.pista_ids),
            Pista.deleted_at.is_(None)
        ).all()
        npc.pistas = pistas
    
    # Add Locais if provided
    if npc_data.local_ids:
        locais = db.query(Local).filter(
            Local.id.in_(npc_data.local_ids),
            Local.deleted_at.is_(None)
        ).all()
        npc.locais = locais
    
    db.add(npc)
    db.commit()
    db.refresh(npc)
    
    return build_npc_response(npc)


@router.put("/{npc_id}", response_model=NPCResponse)
async def update_npc(
    npc_id: UUID,
    npc_data: NPCUpdate,
    db: Session = Depends(get_db),
):
    """Update an NPC"""
    npc = get_npc_or_404(db, npc_id)
    
    # Update scalar fields
    update_data = npc_data.model_dump(exclude_unset=True, exclude={'pista_ids', 'local_ids', 'links'})
    for field, value in update_data.items():
        setattr(npc, field, value)
    
    # Update links if provided
    if npc_data.links is not None:
        npc.links = [link.model_dump() for link in npc_data.links]
    
    # Update Pistas if provided
    if npc_data.pista_ids is not None:
        pistas = db.query(Pista).filter(
            Pista.id.in_(npc_data.pista_ids),
            Pista.deleted_at.is_(None)
        ).all()
        npc.pistas = pistas
    
    # Update Locais if provided
    if npc_data.local_ids is not None:
        locais = db.query(Local).filter(
            Local.id.in_(npc_data.local_ids),
            Local.deleted_at.is_(None)
        ).all()
        npc.locais = locais
    
    npc.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(npc)
    
    return build_npc_response(npc)


@router.delete("/{npc_id}", status_code=204)
async def delete_npc(
    npc_id: UUID,
    db: Session = Depends(get_db),
    hard_delete: bool = False,
):
    """Delete an NPC (soft delete by default)"""
    npc = get_npc_or_404(db, npc_id, include_deleted=True)
    
    if hard_delete:
        db.delete(npc)
    else:
        npc.deleted_at = datetime.utcnow()
    
    db.commit()
    return None


@router.post("/{npc_id}/restore", response_model=NPCResponse)
async def restore_npc(
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """Restore a soft-deleted NPC"""
    npc = db.query(NPC).filter(NPC.id == npc_id).first()
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    
    if npc.deleted_at is None:
        raise HTTPException(status_code=400, detail="NPC não está deletado")
    
    npc.deleted_at = None
    npc.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(npc)
    
    return build_npc_response(npc)


# Relationship management endpoints
@router.post("/{npc_id}/pistas/{pista_id}", response_model=NPCResponse)
async def add_pista_to_npc(
    npc_id: UUID,
    pista_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate a Pista with this NPC"""
    npc = get_npc_or_404(db, npc_id)
    pista = db.query(Pista).filter(Pista.id == pista_id, Pista.deleted_at.is_(None)).first()
    
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    
    if pista not in npc.pistas:
        npc.pistas.append(pista)
        npc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(npc)
    
    return build_npc_response(npc)


@router.delete("/{npc_id}/pistas/{pista_id}", response_model=NPCResponse)
async def remove_pista_from_npc(
    npc_id: UUID,
    pista_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove Pista association from this NPC"""
    npc = get_npc_or_404(db, npc_id)
    pista = db.query(Pista).filter(Pista.id == pista_id).first()
    
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    
    if pista in npc.pistas:
        npc.pistas.remove(pista)
        npc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(npc)
    
    return build_npc_response(npc)


@router.post("/{npc_id}/locais/{local_id}", response_model=NPCResponse)
async def add_local_to_npc(
    npc_id: UUID,
    local_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate a Local with this NPC"""
    npc = get_npc_or_404(db, npc_id)
    local = db.query(Local).filter(Local.id == local_id, Local.deleted_at.is_(None)).first()
    
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    
    if local not in npc.locais:
        npc.locais.append(local)
        npc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(npc)
    
    return build_npc_response(npc)


@router.delete("/{npc_id}/locais/{local_id}", response_model=NPCResponse)
async def remove_local_from_npc(
    npc_id: UUID,
    local_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove Local association from this NPC"""
    npc = get_npc_or_404(db, npc_id)
    local = db.query(Local).filter(Local.id == local_id).first()
    
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    
    if local in npc.locais:
        npc.locais.remove(local)
        npc.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(npc)
    
    return build_npc_response(npc)


# NPC Relationships (Relacoes) endpoints
@router.post("/{npc_id}/relacoes", response_model=RelacaoResponse, status_code=201)
async def create_relacao(
    npc_id: UUID,
    relacao_data: RelacaoCreate,
    db: Session = Depends(get_db),
):
    """Create a relationship between this NPC and another NPC"""
    npc_origem = get_npc_or_404(db, npc_id)
    
    # Validate destination NPC exists
    npc_destino = db.query(NPC).filter(
        NPC.id == relacao_data.npc_destino_id,
        NPC.deleted_at.is_(None)
    ).first()
    
    if not npc_destino:
        raise HTTPException(status_code=404, detail="NPC destino não encontrado")
    
    if npc_id == relacao_data.npc_destino_id:
        raise HTTPException(status_code=400, detail="NPC não pode ter relação consigo mesmo")
    
    # Check if relationship already exists
    existing = db.query(Relacao).filter(
        Relacao.npc_origem_id == npc_id,
        Relacao.npc_destino_id == relacao_data.npc_destino_id,
        Relacao.tipo_relacao == relacao_data.tipo_relacao
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Relação já existe")
    
    # Create relationship
    relacao = Relacao(
        npc_origem_id=npc_id,
        npc_destino_id=relacao_data.npc_destino_id,
        tipo_relacao=relacao_data.tipo_relacao,
        sentimento=relacao_data.sentimento,
        descricao=relacao_data.descricao
    )
    
    db.add(relacao)
    db.commit()
    db.refresh(relacao)
    
    return {
        "id": relacao.id,
        "npc_destino_id": relacao.npc_destino_id,
        "npc_destino": npc_destino,
        "tipo_relacao": relacao.tipo_relacao,
        "sentimento": relacao.sentimento,
        "descricao": relacao.descricao,
        "created_at": relacao.created_at,
        "updated_at": relacao.updated_at,
    }


@router.get("/{npc_id}/relacoes", response_model=List[RelacaoResponse])
async def list_relacoes(
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """List all relationships for this NPC (both as origin and destination)"""
    npc = get_npc_or_404(db, npc_id)
    
    # Get relationships where this NPC is the origin
    relacoes = []
    for r in npc.relacoes_origem:
        relacoes.append({
            "id": r.id,
            "npc_destino_id": r.npc_destino_id,
            "npc_destino": r.npc_destino,
            "tipo_relacao": r.tipo_relacao,
            "sentimento": r.sentimento,
            "descricao": r.descricao,
            "created_at": r.created_at,
            "updated_at": r.updated_at,
        })
    
    return relacoes


@router.delete("/{npc_id}/relacoes/{relacao_id}", status_code=204)
async def delete_relacao(
    npc_id: UUID,
    relacao_id: UUID,
    db: Session = Depends(get_db),
):
    """Delete a relationship"""
    relacao = db.query(Relacao).filter(
        Relacao.id == relacao_id,
        Relacao.npc_origem_id == npc_id
    ).first()
    
    if not relacao:
        raise HTTPException(status_code=404, detail="Relação não encontrada")
    
    db.delete(relacao)
    db.commit()
    return None


# Import/Export endpoints
@router.post("/import")
async def import_npcs(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Import NPCs from a Markdown file with YAML frontmatter"""
    if not file.filename.endswith('.md'):
        raise HTTPException(status_code=400, detail="Arquivo deve ser .md")
    
    content = await file.read()
    content_str = content.decode('utf-8')
    
    result = import_npcs_from_markdown(db, content_str)
    return result


@router.get("/export")
async def export_npcs(
    db: Session = Depends(get_db),
    status: Optional[StatusNPCEnum] = None,
    papel: Optional[str] = None,
    conhecido: Optional[bool] = None,
    importante: Optional[bool] = None,
):
    """Export NPCs to Markdown format with YAML frontmatter"""
    query = db.query(NPC).filter(NPC.deleted_at.is_(None))
    
    if status:
        query = query.filter(NPC.status == status.value)
    if papel:
        query = query.filter(NPC.papel.ilike(f"%{papel}%"))
    if conhecido is not None:
        query = query.filter(NPC.conhecido == conhecido)
    if importante is not None:
        query = query.filter(NPC.importante == importante)
    
    npcs = query.order_by(NPC.nome).all()
    
    md_content = export_npcs_to_markdown(npcs)
    
    timestamp = datetime.now().strftime("%Y-%m-%d")
    filename = f"npcs_export_{timestamp}.md"
    
    return StreamingResponse(
        io.BytesIO(md_content.encode('utf-8')),
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
