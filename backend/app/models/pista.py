"""Pista (Clue) model"""
from sqlalchemy import Column, String, Integer, Text, DateTime, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID, ARRAY, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from enum import Enum

from app.database import Base
from app.models.associations import pista_npc_association, pista_local_association


class TipoPista(str, Enum):
    """Tipo de pista - categoria de investigacao"""
    ARCANO = "arcano"
    FORENSE = "forense"
    LOCAL = "local"
    SOCIAL = "social"


class TipoAcao(str, Enum):
    """Tipo de acao necessaria para descobrir a pista"""
    INTERACAO_SOCIAL = "interacao_social"
    EXPLORACAO = "exploracao"
    ARCANISMO = "arcanismo"
    INVESTIGACAO = "investigacao"


class Threshold(str, Enum):
    """Nivel de dificuldade/importancia da pista"""
    SIMPLES = "simples"
    MEDIA = "media"
    EXPERTISE = "expertise"
    CRITICA = "critica"


class Pista(Base):
    """Represents an investigative clue in the campaign"""
    __tablename__ = 'pistas'
    
    # Primary key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # Basic info
    titulo = Column(String(200), nullable=False, index=True)
    tipo_pista = Column(String(50), nullable=True)  # Flexible string instead of enum
    tipo_acao = Column(SQLEnum(TipoAcao), nullable=True)
    threshold = Column(SQLEnum(Threshold), nullable=True)
    
    # Content (supports Markdown)
    resumo = Column(Text, nullable=True)
    texto_completo = Column(Text, nullable=True)  # Supports Markdown
    
    # Categorization
    tags = Column(ARRAY(String), default=list)
    
    # DEFCON system (optional)
    defcon_minimo = Column(Integer, nullable=True)
    defcon_maximo = Column(Integer, nullable=True)
    
    # Usage guidance
    gatilho_uso = Column(Text, nullable=True)
    consequencias = Column(Text, nullable=True)
    
    # Media
    imagem_url = Column(String(500), nullable=True)
    
    # Master notes
    notas_mestre = Column(Text, nullable=True)
    
    # Links (JSONB array of {titulo, url, tipo})
    links = Column(JSONB, default=list)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)  # Soft delete
    
    # Relationships
    npcs = relationship(
        'NPC',
        secondary=pista_npc_association,
        back_populates='pistas',
        lazy='selectin'
    )
    
    locais = relationship(
        'Local',
        secondary=pista_local_association,
        back_populates='pistas',
        lazy='selectin'
    )
    
    def __repr__(self):
        return f"<Pista(id={self.id}, titulo='{self.titulo}')>"
