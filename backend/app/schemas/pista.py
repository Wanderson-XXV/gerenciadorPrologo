"""Pista schemas"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Any
from datetime import datetime
from uuid import UUID
from enum import Enum

from app.schemas.common import Link, PaginatedResponse


class TipoAcaoEnum(str, Enum):
    """Tipo de acao para descobrir a pista"""
    INTERACAO_SOCIAL = "interacao_social"
    EXPLORACAO = "exploracao"
    ARCANISMO = "arcanismo"
    INVESTIGACAO = "investigacao"


class ThresholdEnum(str, Enum):
    """Nivel de dificuldade da pista"""
    SIMPLES = "simples"
    MEDIA = "media"
    EXPERTISE = "expertise"
    CRITICA = "critica"


# Summary schemas for nested relationships
class NPCSummary(BaseModel):
    """Minimal NPC info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


class LocalSummary(BaseModel):
    """Minimal Local info for nested responses"""
    id: UUID
    nome: str
    descricao_curta: Optional[str] = None
    
    class Config:
        from_attributes = True


class PistaBase(BaseModel):
    """Base schema for Pista"""
    titulo: str = Field(..., min_length=1, max_length=200)
    tipo_pista: Optional[str] = None
    tipo_acao: Optional[TipoAcaoEnum] = None
    threshold: Optional[ThresholdEnum] = None
    resumo: Optional[str] = None
    texto_completo: Optional[str] = None  # Supports Markdown
    tags: Optional[List[str]] = []
    defcon_minimo: Optional[int] = Field(None, ge=1, le=5)
    defcon_maximo: Optional[int] = Field(None, ge=1, le=5)
    gatilho_uso: Optional[str] = None
    consequencias: Optional[str] = None
    imagem_url: Optional[str] = None
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = []
    
    @field_validator('defcon_maximo')
    @classmethod
    def validate_defcon_range(cls, v, info):
        if v is not None and 'defcon_minimo' in info.data:
            defcon_min = info.data.get('defcon_minimo')
            if defcon_min is not None and v < defcon_min:
                raise ValueError('defcon_maximo deve ser >= defcon_minimo')
        return v


class PistaCreate(PistaBase):
    """Schema for creating a Pista"""
    npc_ids: Optional[List[UUID]] = []
    local_ids: Optional[List[UUID]] = []


class PistaUpdate(BaseModel):
    """Schema for updating a Pista (all fields optional)"""
    titulo: Optional[str] = Field(None, min_length=1, max_length=200)
    tipo_pista: Optional[str] = None
    tipo_acao: Optional[TipoAcaoEnum] = None
    threshold: Optional[ThresholdEnum] = None
    resumo: Optional[str] = None
    texto_completo: Optional[str] = None
    tags: Optional[List[str]] = None
    defcon_minimo: Optional[int] = Field(None, ge=1, le=5)
    defcon_maximo: Optional[int] = Field(None, ge=1, le=5)
    gatilho_uso: Optional[str] = None
    consequencias: Optional[str] = None
    imagem_url: Optional[str] = None
    notas_mestre: Optional[str] = None
    links: Optional[List[Link]] = None
    npc_ids: Optional[List[UUID]] = None
    local_ids: Optional[List[UUID]] = None


class PistaSummary(BaseModel):
    """Minimal Pista info for nested responses"""
    id: UUID
    titulo: str
    resumo: Optional[str] = None
    
    class Config:
        from_attributes = True


class PistaResponse(PistaBase):
    """Schema for Pista response with all fields and relationships"""
    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: Optional[datetime] = None
    npcs: List[NPCSummary] = []
    locais: List[LocalSummary] = []
    
    class Config:
        from_attributes = True


class PistaListResponse(PaginatedResponse[PistaResponse]):
    """Paginated list of Pistas"""
    pass
