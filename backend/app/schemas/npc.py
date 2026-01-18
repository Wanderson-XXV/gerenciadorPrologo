"""NPC schemas"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum

from app.schemas.common import Link, PaginatedResponse


class StatusNPCEnum(str, Enum):
    """Status do NPC"""
    VIVO = "vivo"
    MORTO = "morto"
    DESCONHECIDO = "desconhecido"


# Summary schemas for nested relationships
class PistaSummary(BaseModel):
    """Minimal Pista info for nested responses"""
    id: UUID
    titulo: str
    resumo: Optional[str] = None
    
    class Config:
        from_attributes = True


class LocalSummary(BaseModel):
    """Minimal Local info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


class NPCSummary(BaseModel):
    """Minimal NPC info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


# Relacao schemas
class RelacaoBase(BaseModel):
    """Base schema for NPC relationship"""
    npc_destino_id: UUID
    tipo_relacao: str = Field(..., min_length=1, max_length=100)
    sentimento: Optional[str] = Field(None, max_length=200)
    descricao: Optional[str] = None


class RelacaoCreate(RelacaoBase):
    """Schema for creating a relationship"""
    pass


class RelacaoResponse(BaseModel):
    """Schema for relationship response"""
    id: UUID
    npc_destino_id: UUID
    npc_destino: Optional[NPCSummary] = None
    tipo_relacao: str
    sentimento: Optional[str] = None
    descricao: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class NPCBase(BaseModel):
    """Base schema for NPC"""
    nome: str = Field(..., min_length=1, max_length=200)
    papel: Optional[str] = Field(None, max_length=100)
    status: Optional[StatusNPCEnum] = StatusNPCEnum.VIVO
    conhecido: Optional[bool] = False
    importante: Optional[bool] = False
    idade_aparente: Optional[int] = Field(None, ge=0)
    descricao_curta: Optional[str] = None
    aparencia: Optional[str] = None  # Supports Markdown
    personalidade: Optional[str] = None
    motivacoes: Optional[str] = None
    segredos: Optional[str] = None
    tags: Optional[List[str]] = []
    imagens: Optional[List[str]] = []  # Array of image URLs
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = []


class NPCCreate(NPCBase):
    """Schema for creating an NPC"""
    pista_ids: Optional[List[UUID]] = []
    local_ids: Optional[List[UUID]] = []


class NPCUpdate(BaseModel):
    """Schema for updating an NPC (all fields optional)"""
    nome: Optional[str] = Field(None, min_length=1, max_length=200)
    papel: Optional[str] = Field(None, max_length=100)
    status: Optional[StatusNPCEnum] = None
    conhecido: Optional[bool] = None
    importante: Optional[bool] = None
    idade_aparente: Optional[int] = Field(None, ge=0)
    descricao_curta: Optional[str] = None
    aparencia: Optional[str] = None
    personalidade: Optional[str] = None
    motivacoes: Optional[str] = None
    segredos: Optional[str] = None
    tags: Optional[List[str]] = None
    imagens: Optional[List[str]] = None
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = None
    pista_ids: Optional[List[UUID]] = None
    local_ids: Optional[List[UUID]] = None


class NPCResponse(NPCBase):
    """Schema for NPC response with all fields and relationships"""
    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime] = None
    pistas: List[PistaSummary] = []
    locais: List[LocalSummary] = []
    relacoes: List[RelacaoResponse] = []
    
    class Config:
        from_attributes = True


class NPCListResponse(PaginatedResponse[NPCResponse]):
    """Paginated list of NPCs"""
    pass
