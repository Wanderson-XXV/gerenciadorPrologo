"""Pistas router with full CRUD and relationship management"""
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from typing import Optional, List, Union
from uuid import UUID
from datetime import datetime
from math import ceil
import io

from app.database import get_db
from app.models import Pista, NPC, Local, TipoAcao, Threshold
from app.schemas.pista import (
    PistaCreate, PistaUpdate, PistaResponse, PistaListResponse,
    TipoAcaoEnum, ThresholdEnum
)
from app.config import get_settings
from app.services.import_export import export_pistas_to_markdown, import_pistas_from_markdown

router = APIRouter()
settings = get_settings()


def get_pista_or_404(db: Session, pista_id: UUID, include_deleted: bool = False) -> Pista:
    """Get a pista by ID or raise 404"""
    query = db.query(Pista).filter(Pista.id == pista_id)
    if not include_deleted:
        query = query.filter(Pista.deleted_at.is_(None))
    pista = query.first()
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    return pista


@router.get("", response_model=PistaListResponse)
async def list_pistas(
    db: Session = Depends(get_db),
    # Filters
    tipo_pista: Optional[str] = None,
    tipo_acao: Optional[TipoAcaoEnum] = None,
    threshold: Optional[ThresholdEnum] = None,
    tags: Optional[str] = Query(None, description="Comma-separated tags"),
    defcon_min: Optional[int] = Query(None, ge=1, le=5),
    defcon_max: Optional[int] = Query(None, ge=1, le=5),
    npc_id: Optional[UUID] = None,
    local_id: Optional[UUID] = None,
    search: Optional[str] = None,
    # Pagination - flexible with high limits
    page: int = Query(1, ge=1),
    limit: Union[int, str] = Query(100, description="Items per page. Use 'all' or high number for all items"),
    include_deleted: bool = False,
):
    """
    List all pistas with optional filters and flexible pagination.
    
    - **limit**: Default 100. Use high numbers (up to 10000) or 'all' to get all items.
    - **tags**: Comma-separated list of tags to filter by
    - **search**: Full-text search in titulo, resumo, texto_completo
    """
    # Handle 'all' limit
    if isinstance(limit, str) and limit.lower() == 'all':
        limit = settings.max_page_limit
    else:
        limit = min(int(limit), settings.max_page_limit)
    
    # Base query
    query = db.query(Pista)
    
    # Soft delete filter
    if not include_deleted:
        query = query.filter(Pista.deleted_at.is_(None))
    
    # Apply filters
    if tipo_pista:
        query = query.filter(Pista.tipo_pista == tipo_pista)
    
    if tipo_acao:
        query = query.filter(Pista.tipo_acao == tipo_acao.value)
    
    if threshold:
        query = query.filter(Pista.threshold == threshold.value)
    
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        for tag in tag_list:
            query = query.filter(Pista.tags.any(tag))
    
    if defcon_min is not None:
        query = query.filter(
            or_(Pista.defcon_minimo.is_(None), Pista.defcon_minimo >= defcon_min)
        )
    
    if defcon_max is not None:
        query = query.filter(
            or_(Pista.defcon_maximo.is_(None), Pista.defcon_maximo <= defcon_max)
        )
    
    if npc_id:
        query = query.filter(Pista.npcs.any(NPC.id == npc_id))
    
    if local_id:
        query = query.filter(Pista.locais.any(Local.id == local_id))
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Pista.titulo.ilike(search_term),
                Pista.resumo.ilike(search_term),
                Pista.texto_completo.ilike(search_term),
                Pista.notas_mestre.ilike(search_term)
            )
        )
    
    # Count total
    total = query.count()
    
    # Order and paginate
    query = query.order_by(Pista.created_at.desc())
    offset = (page - 1) * limit
    items = query.offset(offset).limit(limit).all()
    
    # Calculate pages
    pages = ceil(total / limit) if limit > 0 else 0
    
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
        "items": items
    }


@router.get("/{pista_id}", response_model=PistaResponse)
async def get_pista(
    pista_id: UUID,
    db: Session = Depends(get_db),
    include_deleted: bool = False,
):
    """Get a single pista by ID with all relationships"""
    return get_pista_or_404(db, pista_id, include_deleted)


@router.post("", response_model=PistaResponse, status_code=201)
async def create_pista(
    pista_data: PistaCreate,
    db: Session = Depends(get_db),
):
    """Create a new pista"""
    # Create pista instance
    pista_dict = pista_data.model_dump(exclude={'npc_ids', 'local_ids', 'links'})
    
    # Convert links to dict format
    if pista_data.links:
        pista_dict['links'] = [link.model_dump() for link in pista_data.links]
    else:
        pista_dict['links'] = []
    
    pista = Pista(**pista_dict)
    
    # Add NPCs if provided
    if pista_data.npc_ids:
        npcs = db.query(NPC).filter(
            NPC.id.in_(pista_data.npc_ids),
            NPC.deleted_at.is_(None)
        ).all()
        pista.npcs = npcs
    
    # Add Locais if provided
    if pista_data.local_ids:
        locais = db.query(Local).filter(
            Local.id.in_(pista_data.local_ids),
            Local.deleted_at.is_(None)
        ).all()
        pista.locais = locais
    
    db.add(pista)
    db.commit()
    db.refresh(pista)
    
    return pista


@router.put("/{pista_id}", response_model=PistaResponse)
async def update_pista(
    pista_id: UUID,
    pista_data: PistaUpdate,
    db: Session = Depends(get_db),
):
    """Update a pista (full update)"""
    pista = get_pista_or_404(db, pista_id)
    
    # Update scalar fields
    update_data = pista_data.model_dump(exclude_unset=True, exclude={'npc_ids', 'local_ids', 'links'})
    for field, value in update_data.items():
        setattr(pista, field, value)
    
    # Update links if provided
    if pista_data.links is not None:
        pista.links = [link.model_dump() for link in pista_data.links]
    
    # Update NPCs if provided
    if pista_data.npc_ids is not None:
        npcs = db.query(NPC).filter(
            NPC.id.in_(pista_data.npc_ids),
            NPC.deleted_at.is_(None)
        ).all()
        pista.npcs = npcs
    
    # Update Locais if provided
    if pista_data.local_ids is not None:
        locais = db.query(Local).filter(
            Local.id.in_(pista_data.local_ids),
            Local.deleted_at.is_(None)
        ).all()
        pista.locais = locais
    
    pista.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(pista)
    
    return pista


@router.delete("/{pista_id}", status_code=204)
async def delete_pista(
    pista_id: UUID,
    db: Session = Depends(get_db),
    hard_delete: bool = False,
):
    """
    Delete a pista.
    
    - Default: Soft delete (sets deleted_at timestamp)
    - With hard_delete=true: Permanently removes from database
    """
    pista = get_pista_or_404(db, pista_id, include_deleted=True)
    
    if hard_delete:
        db.delete(pista)
    else:
        pista.deleted_at = datetime.utcnow()
    
    db.commit()
    return None


@router.post("/{pista_id}/restore", response_model=PistaResponse)
async def restore_pista(
    pista_id: UUID,
    db: Session = Depends(get_db),
):
    """Restore a soft-deleted pista"""
    pista = db.query(Pista).filter(Pista.id == pista_id).first()
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    
    if pista.deleted_at is None:
        raise HTTPException(status_code=400, detail="Pista não está deletada")
    
    pista.deleted_at = None
    pista.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(pista)
    
    return pista


# Relationship management endpoints
@router.post("/{pista_id}/npcs/{npc_id}", response_model=PistaResponse)
async def add_npc_to_pista(
    pista_id: UUID,
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate an NPC with this pista"""
    pista = get_pista_or_404(db, pista_id)
    npc = db.query(NPC).filter(NPC.id == npc_id, NPC.deleted_at.is_(None)).first()
    
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    
    if npc not in pista.npcs:
        pista.npcs.append(npc)
        pista.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(pista)
    
    return pista


@router.delete("/{pista_id}/npcs/{npc_id}", response_model=PistaResponse)
async def remove_npc_from_pista(
    pista_id: UUID,
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove NPC association from this pista"""
    pista = get_pista_or_404(db, pista_id)
    npc = db.query(NPC).filter(NPC.id == npc_id).first()
    
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    
    if npc in pista.npcs:
        pista.npcs.remove(npc)
        pista.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(pista)
    
    return pista


@router.post("/{pista_id}/locais/{local_id}", response_model=PistaResponse)
async def add_local_to_pista(
    pista_id: UUID,
    local_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate a Local with this pista"""
    pista = get_pista_or_404(db, pista_id)
    local = db.query(Local).filter(Local.id == local_id, Local.deleted_at.is_(None)).first()
    
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    
    if local not in pista.locais:
        pista.locais.append(local)
        pista.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(pista)
    
    return pista


@router.delete("/{pista_id}/locais/{local_id}", response_model=PistaResponse)
async def remove_local_from_pista(
    pista_id: UUID,
    local_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove Local association from this pista"""
    pista = get_pista_or_404(db, pista_id)
    local = db.query(Local).filter(Local.id == local_id).first()
    
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    
    if local in pista.locais:
        pista.locais.remove(local)
        pista.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(pista)
    
    return pista


# Import/Export endpoints
@router.post("/import")
async def import_pistas(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """
    Import pistas from a Markdown file with YAML frontmatter.
    
    Performs upsert: updates if exists (by titulo), inserts if not.
    """
    if not file.filename.endswith('.md'):
        raise HTTPException(status_code=400, detail="Arquivo deve ser .md")
    
    content = await file.read()
    content_str = content.decode('utf-8')
    
    result = import_pistas_from_markdown(db, content_str)
    return result


@router.get("/export")
async def export_pistas(
    db: Session = Depends(get_db),
    # Same filters as list
    tipo_pista: Optional[str] = None,
    tipo_acao: Optional[TipoAcaoEnum] = None,
    threshold: Optional[ThresholdEnum] = None,
    tags: Optional[str] = None,
):
    """
    Export pistas to Markdown format with YAML frontmatter.
    
    Applies same filters as list endpoint.
    """
    # Build query with filters
    query = db.query(Pista).filter(Pista.deleted_at.is_(None))
    
    if tipo_pista:
        query = query.filter(Pista.tipo_pista == tipo_pista)
    if tipo_acao:
        query = query.filter(Pista.tipo_acao == tipo_acao.value)
    if threshold:
        query = query.filter(Pista.threshold == threshold.value)
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        for tag in tag_list:
            query = query.filter(Pista.tags.any(tag))
    
    pistas = query.order_by(Pista.titulo).all()
    
    # Generate markdown content
    md_content = export_pistas_to_markdown(pistas)
    
    # Return as downloadable file
    timestamp = datetime.now().strftime("%Y-%m-%d")
    filename = f"pistas_export_{timestamp}.md"
    
    return StreamingResponse(
        io.BytesIO(md_content.encode('utf-8')),
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
