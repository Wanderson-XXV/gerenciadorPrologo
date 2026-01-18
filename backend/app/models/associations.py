"""Association tables for many-to-many relationships"""
from sqlalchemy import Table, Column, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime

from app.database import Base

# Pista <-> NPC association
pista_npc_association = Table(
    'pista_npc',
    Base.metadata,
    Column('pista_id', UUID(as_uuid=True), ForeignKey('pistas.id', ondelete='CASCADE'), primary_key=True),
    Column('npc_id', UUID(as_uuid=True), ForeignKey('npcs.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime, default=datetime.utcnow),
    UniqueConstraint('pista_id', 'npc_id', name='uq_pista_npc')
)

# Pista <-> Local association
pista_local_association = Table(
    'pista_local',
    Base.metadata,
    Column('pista_id', UUID(as_uuid=True), ForeignKey('pistas.id', ondelete='CASCADE'), primary_key=True),
    Column('local_id', UUID(as_uuid=True), ForeignKey('locais.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime, default=datetime.utcnow),
    UniqueConstraint('pista_id', 'local_id', name='uq_pista_local')
)

# NPC <-> Local association
npc_local_association = Table(
    'npc_local',
    Base.metadata,
    Column('npc_id', UUID(as_uuid=True), ForeignKey('npcs.id', ondelete='CASCADE'), primary_key=True),
    Column('local_id', UUID(as_uuid=True), ForeignKey('locais.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime, default=datetime.utcnow),
    UniqueConstraint('npc_id', 'local_id', name='uq_npc_local')
)
