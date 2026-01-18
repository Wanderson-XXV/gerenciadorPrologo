"""Common schemas shared across entities"""
from pydantic import BaseModel
from typing import Generic, TypeVar, List, Optional
from datetime import datetime
from uuid import UUID

T = TypeVar('T')


class Link(BaseModel):
    """Schema for external links (soundtracks, references, etc.)"""
    titulo: str
    url: str
    tipo: Optional[str] = None  # soundtrack, reference, image, video, etc.
    
    class Config:
        from_attributes = True


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response wrapper"""
    total: int
    page: int
    limit: int
    pages: int
    items: List[T]
    
    class Config:
        from_attributes = True


class ImportResult(BaseModel):
    """Result of import operation"""
    imported: int
    updated: int
    skipped: int
    errors: List[dict]


class StatsResponse(BaseModel):
    """Response for statistics endpoint"""
    pistas: dict
    npcs: dict
    locais: dict


class SearchResult(BaseModel):
    """Individual search result"""
    id: UUID
    entity_type: str
    titulo: Optional[str] = None
    nome: Optional[str] = None
    resumo: Optional[str] = None
    descricao_curta: Optional[str] = None
    relevance: float
    
    class Config:
        from_attributes = True


class SearchResponse(BaseModel):
    """Response for global search"""
    query: str
    results: dict
