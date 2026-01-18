"""NPC model"""
from sqlalchemy import Column, String, Integer, Text, DateTime, Boolean, Enum as SQLEnum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, ARRAY, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from enum import Enum

from app.database import Base
from app.models.associations import pista_npc_association, npc_local_association


class StatusNPC(str, Enum):
    """Status atual do NPC"""
    VIVO = "vivo"
    MORTO = "morto"
    DESCONHECIDO = "desconhecido"


class NPC(Base):
    """Represents a Non-Player Character in the campaign"""
    __tablename__ = 'npcs'
    
    # Primary key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # Basic info
    nome = Column(String(200), nullable=False, index=True)
    papel = Column(String(100), nullable=True)  # mentor, aliado, vilao, etc.
    status = Column(SQLEnum(StatusNPC), default=StatusNPC.VIVO)
    
    # Flags
    conhecido = Column(Boolean, default=False)  # Se os jogadores conhecem
    importante = Column(Boolean, default=False)  # Se e um NPC importante
    
    # Physical description
    idade_aparente = Column(Integer, nullable=True)
    descricao_curta = Column(Text, nullable=True)
    aparencia = Column(Text, nullable=True)  # Supports Markdown
    
    # Personality & motivations (all support Markdown)
    personalidade = Column(Text, nullable=True)
    motivacoes = Column(Text, nullable=True)
    segredos = Column(Text, nullable=True)
    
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
        secondary=pista_npc_association,
        back_populates='npcs',
        lazy='selectin'
    )
    
    # Relationships - Locais
    locais = relationship(
        'Local',
        secondary=npc_local_association,
        back_populates='npcs',
        lazy='selectin'
    )
    
    # Relationships with other NPCs
    relacoes_origem = relationship(
        'Relacao',
        foreign_keys='Relacao.npc_origem_id',
        back_populates='npc_origem',
        cascade='all, delete-orphan',
        lazy='selectin'
    )
    
    relacoes_destino = relationship(
        'Relacao',
        foreign_keys='Relacao.npc_destino_id',
        back_populates='npc_destino',
        lazy='selectin'
    )
    
    def __repr__(self):
        return f"<NPC(id={self.id}, nome='{self.nome}')>"


class Relacao(Base):
    """Represents a relationship between two NPCs"""
    __tablename__ = 'relacoes'
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # Foreign keys
    npc_origem_id = Column(UUID(as_uuid=True), ForeignKey('npcs.id', ondelete='CASCADE'), nullable=False)
    npc_destino_id = Column(UUID(as_uuid=True), ForeignKey('npcs.id', ondelete='CASCADE'), nullable=False)
    
    # Relationship details
    tipo_relacao = Column(String(100), nullable=False)  # orientador, inimigo, aliado, etc.
    sentimento = Column(String(200), nullable=True)  # culpa, esperanca, desconfianca, etc.
    descricao = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships back to NPCs
    npc_origem = relationship('NPC', foreign_keys=[npc_origem_id], back_populates='relacoes_origem')
    npc_destino = relationship('NPC', foreign_keys=[npc_destino_id], back_populates='relacoes_destino')
    
    def __repr__(self):
        return f"<Relacao(origem={self.npc_origem_id}, destino={self.npc_destino_id}, tipo='{self.tipo_relacao}')>"
