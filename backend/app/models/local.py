"""Local (Location) model"""
from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.dialects.postgresql import UUID, ARRAY, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime

from app.database import Base
from app.models.associations import pista_local_association, npc_local_association


class Local(Base):
    """Represents a location in the campaign"""
    __tablename__ = 'locais'
    
    # Primary key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # Basic info
    nome = Column(String(200), nullable=False, index=True)
    tipo_local = Column(String(100), nullable=True)  # cemiterio, taverna, floresta, etc.
    
    # Descriptions (all support Markdown)
    descricao_curta = Column(Text, nullable=True)
    descricao_detalhada = Column(Text, nullable=True)
    atmosfera = Column(Text, nullable=True)
    
    # Narrative hooks
    ganchos = Column(ARRAY(String), default=list)
    
    # Categorization
    tags = Column(ARRAY(String), default=list)
    
    # Media (array of image URLs)
    imagens = Column(ARRAY(String), default=list)
    
    # Master notes
    notas_mestre = Column(Text, nullable=True)
    
    # Links (JSONB array of {titulo, url, tipo})
    links = Column(JSONB, default=list)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    deleted_at = Column(DateTime, nullable=True)  # Soft delete
    
    # Relationships - Pistas
    pistas = relationship(
        'Pista',
        secondary=pista_local_association,
        back_populates='locais',
        lazy='selectin'
    )
    
    # Relationships - NPCs
    npcs = relationship(
        'NPC',
        secondary=npc_local_association,
        back_populates='locais',
        lazy='selectin'
    )
    
    def __repr__(self):
        return f"<Local(id={self.id}, nome='{self.nome}')>"
