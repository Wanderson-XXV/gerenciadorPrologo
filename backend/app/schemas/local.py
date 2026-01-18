"""Local schemas"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID

from app.schemas.common import Link, PaginatedResponse


# Summary schemas for nested relationships
class PistaSummary(BaseModel):
    """Minimal Pista info for nested responses"""
    id: UUID
    titulo: str
    resumo: Optional[str] = None
    
    class Config:
        from_attributes = True


class NPCSummary(BaseModel):
    """Minimal NPC info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


class LocalBase(BaseModel):
    """Base schema for Local"""
    nome: str = Field(..., min_length=1, max_length=200)
    tipo_local: Optional[str] = Field(None, max_length=100)
    descricao_curta: Optional[str] = None
    descricao_detalhada: Optional[str] = None  # Supports Markdown
    atmosfera: Optional[str] = None
    ganchos: Optional[List[str]] = []  # Narrative hooks
    tags: Optional[List[str]] = []
    imagens: Optional[List[str]] = []  # Array of image URLs
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = []


class LocalCreate(LocalBase):
    """Schema for creating a Local"""
    pista_ids: Optional[List[UUID]] = []
    npc_ids: Optional[List[UUID]] = []


class LocalUpdate(BaseModel):
    """Schema for updating a Local (all fields optional)"""
    nome: Optional[str] = Field(None, min_length=1, max_length=200)
    tipo_local: Optional[str] = Field(None, max_length=100)
    descricao_curta: Optional[str] = None
    descricao_detalhada: Optional[str] = None
    atmosfera: Optional[str] = None
    ganchos: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    imagens: Optional[List[str]] = None
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = None
    pista_ids: Optional[List[UUID]] = None
    npc_ids: Optional[List[UUID]] = None


class LocalSummary(BaseModel):
    """Minimal Local info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


class LocalResponse(LocalBase):
    """Schema for Local response with all fields and relationships"""
    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime] = None
    pistas: List[PistaSummary] = []
    npcs: List[NPCSummary] = []
    
    class Config:
        from_attributes = True


class LocalListResponse(PaginatedResponse[LocalResponse]):
    """Paginated list of Locais"""
    pass
