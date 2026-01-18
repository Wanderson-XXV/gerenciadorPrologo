"""Locais router with full CRUD and relationship management"""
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
from app.models import Pista, NPC, Local
from app.schemas.local import (
    LocalCreate, LocalUpdate, LocalResponse, LocalListResponse
)
from app.config import get_settings
from app.services.import_export import export_locais_to_markdown, import_locais_from_markdown

router = APIRouter()
settings = get_settings()


def get_local_or_404(db: Session, local_id: UUID, include_deleted: bool = False) -> Local:
    """Get a local by ID or raise 404"""
    query = db.query(Local).filter(Local.id == local_id)
    if not include_deleted:
        query = query.filter(Local.deleted_at.is_(None))
    local = query.first()
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    return local


@router.get("", response_model=LocalListResponse)
async def list_locais(
    db: Session = Depends(get_db),
    # Filters
    tipo_local: Optional[str] = None,
    tags: Optional[str] = Query(None, description="Comma-separated tags"),
    pista_id: Optional[UUID] = None,
    npc_id: Optional[UUID] = None,
    search: Optional[str] = None,
    # Pagination
    page: int = Query(1, ge=1),
    limit: Union[int, str] = Query(100, description="Items per page. Use 'all' for all items"),
    include_deleted: bool = False,
):
    """
    List all locais with optional filters and flexible pagination.
    """
    # Handle 'all' limit
    if isinstance(limit, str) and limit.lower() == 'all':
        limit = settings.max_page_limit
    else:
        limit = min(int(limit), settings.max_page_limit)
    
    # Base query
    query = db.query(Local)
    
    # Soft delete filter
    if not include_deleted:
        query = query.filter(Local.deleted_at.is_(None))
    
    # Apply filters
    if tipo_local:
        query = query.filter(Local.tipo_local.ilike(f"%{tipo_local}%"))
    
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        for tag in tag_list:
            query = query.filter(Local.tags.any(tag))
    
    if pista_id:
        query = query.filter(Local.pistas.any(Pista.id == pista_id))
    
    if npc_id:
        query = query.filter(Local.npcs.any(NPC.id == npc_id))
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Local.nome.ilike(search_term),
                Local.descricao_curta.ilike(search_term),
                Local.descricao_detalhada.ilike(search_term),
                Local.atmosfera.ilike(search_term),
                Local.notas_mestre.ilike(search_term)
            )
        )
    
    # Count total
    total = query.count()
    
    # Order and paginate
    query = query.order_by(Local.nome)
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


@router.get("/{local_id}", response_model=LocalResponse)
async def get_local(
    local_id: UUID,
    db: Session = Depends(get_db),
    include_deleted: bool = False,
):
    """Get a single local by ID with all relationships"""
    return get_local_or_404(db, local_id, include_deleted)


@router.post("", response_model=LocalResponse, status_code=201)
async def create_local(
    local_data: LocalCreate,
    db: Session = Depends(get_db),
):
    """Create a new local"""
    # Create local instance
    local_dict = local_data.model_dump(exclude={'pista_ids', 'npc_ids', 'links'})
    
    # Convert links to dict format
    if local_data.links:
        local_dict['links'] = [link.model_dump() for link in local_data.links]
    else:
        local_dict['links'] = []
    
    local = Local(**local_dict)
    
    # Add Pistas if provided
    if local_data.pista_ids:
        pistas = db.query(Pista).filter(
            Pista.id.in_(local_data.pista_ids),
            Pista.deleted_at.is_(None)
        ).all()
        local.pistas = pistas
    
    # Add NPCs if provided
    if local_data.npc_ids:
        npcs = db.query(NPC).filter(
            NPC.id.in_(local_data.npc_ids),
            NPC.deleted_at.is_(None)
        ).all()
        local.npcs = npcs
    
    db.add(local)
    db.commit()
    db.refresh(local)
    
    return local


@router.put("/{local_id}", response_model=LocalResponse)
async def update_local(
    local_id: UUID,
    local_data: LocalUpdate,
    db: Session = Depends(get_db),
):
    """Update a local"""
    local = get_local_or_404(db, local_id)
    
    # Update scalar fields
    update_data = local_data.model_dump(exclude_unset=True, exclude={'pista_ids', 'npc_ids', 'links'})
    for field, value in update_data.items():
        setattr(local, field, value)
    
    # Update links if provided
    if local_data.links is not None:
        local.links = [link.model_dump() for link in local_data.links]
    
    # Update Pistas if provided
    if local_data.pista_ids is not None:
        pistas = db.query(Pista).filter(
            Pista.id.in_(local_data.pista_ids),
            Pista.deleted_at.is_(None)
        ).all()
        local.pistas = pistas
    
    # Update NPCs if provided
    if local_data.npc_ids is not None:
        npcs = db.query(NPC).filter(
            NPC.id.in_(local_data.npc_ids),
            NPC.deleted_at.is_(None)
        ).all()
        local.npcs = npcs
    
    local.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(local)
    
    return local


@router.delete("/{local_id}", status_code=204)
async def delete_local(
    local_id: UUID,
    db: Session = Depends(get_db),
    hard_delete: bool = False,
):
    """Delete a local (soft delete by default)"""
    local = get_local_or_404(db, local_id, include_deleted=True)
    
    if hard_delete:
        db.delete(local)
    else:
        local.deleted_at = datetime.utcnow()
    
    db.commit()
    return None


@router.post("/{local_id}/restore", response_model=LocalResponse)
async def restore_local(
    local_id: UUID,
    db: Session = Depends(get_db),
):
    """Restore a soft-deleted local"""
    local = db.query(Local).filter(Local.id == local_id).first()
    if not local:
        raise HTTPException(status_code=404, detail="Local não encontrado")
    
    if local.deleted_at is None:
        raise HTTPException(status_code=400, detail="Local não está deletado")
    
    local.deleted_at = None
    local.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(local)
    
    return local


# Relationship management endpoints
@router.post("/{local_id}/pistas/{pista_id}", response_model=LocalResponse)
async def add_pista_to_local(
    local_id: UUID,
    pista_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate a Pista with this Local"""
    local = get_local_or_404(db, local_id)
    pista = db.query(Pista).filter(Pista.id == pista_id, Pista.deleted_at.is_(None)).first()
    
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    
    if pista not in local.pistas:
        local.pistas.append(pista)
        local.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(local)
    
    return local


@router.delete("/{local_id}/pistas/{pista_id}", response_model=LocalResponse)
async def remove_pista_from_local(
    local_id: UUID,
    pista_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove Pista association from this Local"""
    local = get_local_or_404(db, local_id)
    pista = db.query(Pista).filter(Pista.id == pista_id).first()
    
    if not pista:
        raise HTTPException(status_code=404, detail="Pista não encontrada")
    
    if pista in local.pistas:
        local.pistas.remove(pista)
        local.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(local)
    
    return local


@router.post("/{local_id}/npcs/{npc_id}", response_model=LocalResponse)
async def add_npc_to_local(
    local_id: UUID,
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """Associate an NPC with this Local"""
    local = get_local_or_404(db, local_id)
    npc = db.query(NPC).filter(NPC.id == npc_id, NPC.deleted_at.is_(None)).first()
    
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    
    if npc not in local.npcs:
        local.npcs.append(npc)
        local.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(local)
    
    return local


@router.delete("/{local_id}/npcs/{npc_id}", response_model=LocalResponse)
async def remove_npc_from_local(
    local_id: UUID,
    npc_id: UUID,
    db: Session = Depends(get_db),
):
    """Remove NPC association from this Local"""
    local = get_local_or_404(db, local_id)
    npc = db.query(NPC).filter(NPC.id == npc_id).first()
    
    if not npc:
        raise HTTPException(status_code=404, detail="NPC não encontrado")
    
    if npc in local.npcs:
        local.npcs.remove(npc)
        local.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(local)
    
    return local


# Import/Export endpoints
@router.post("/import")
async def import_locais(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Import locais from a Markdown file with YAML frontmatter"""
    if not file.filename.endswith('.md'):
        raise HTTPException(status_code=400, detail="Arquivo deve ser .md")
    
    content = await file.read()
    content_str = content.decode('utf-8')
    
    result = import_locais_from_markdown(db, content_str)
    return result


@router.get("/export")
async def export_locais(
    db: Session = Depends(get_db),
    tipo_local: Optional[str] = None,
    tags: Optional[str] = None,
):
    """Export locais to Markdown format with YAML frontmatter"""
    query = db.query(Local).filter(Local.deleted_at.is_(None))
    
    if tipo_local:
        query = query.filter(Local.tipo_local.ilike(f"%{tipo_local}%"))
    if tags:
        tag_list = [t.strip() for t in tags.split(",")]
        for tag in tag_list:
            query = query.filter(Local.tags.any(tag))
    
    locais = query.order_by(Local.nome).all()
    
    md_content = export_locais_to_markdown(locais)
    
    timestamp = datetime.now().strftime("%Y-%m-%d")
    filename = f"locais_export_{timestamp}.md"
    
    return StreamingResponse(
        io.BytesIO(md_content.encode('utf-8')),
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
