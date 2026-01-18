"""Initial schema

Revision ID: 0001
Revises: 
Create Date: 2026-01-18

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '0001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create pistas table
    op.create_table(
        'pistas',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('titulo', sa.String(length=200), nullable=False),
        sa.Column('tipo_pista', sa.String(length=50), nullable=True),
        sa.Column('tipo_acao', sa.Enum('INTERACAO_SOCIAL', 'EXPLORACAO', 'ARCANISMO', 'INVESTIGACAO', name='tipoacao'), nullable=True),
        sa.Column('threshold', sa.Enum('SIMPLES', 'MEDIA', 'EXPERTISE', 'CRITICA', name='threshold'), nullable=True),
        sa.Column('resumo', sa.Text(), nullable=True),
        sa.Column('texto_completo', sa.Text(), nullable=True),
        sa.Column('tags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('defcon_minimo', sa.Integer(), nullable=True),
        sa.Column('defcon_maximo', sa.Integer(), nullable=True),
        sa.Column('gatilho_uso', sa.Text(), nullable=True),
        sa.Column('consequencias', sa.Text(), nullable=True),
        sa.Column('imagem_url', sa.String(length=500), nullable=True),
        sa.Column('notas_mestre', sa.Text(), nullable=True),
        sa.Column('links', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.Column('deleted_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pistas_titulo'), 'pistas', ['titulo'], unique=False)

    # Create npcs table
    op.create_table(
        'npcs',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('nome', sa.String(length=200), nullable=False),
        sa.Column('papel', sa.String(length=100), nullable=True),
        sa.Column('status', sa.Enum('VIVO', 'MORTO', 'DESCONHECIDO', name='statusnpc'), nullable=True),
        sa.Column('conhecido', sa.Boolean(), nullable=True),
        sa.Column('importante', sa.Boolean(), nullable=True),
        sa.Column('idade_aparente', sa.Integer(), nullable=True),
        sa.Column('descricao_curta', sa.Text(), nullable=True),
        sa.Column('aparencia', sa.Text(), nullable=True),
        sa.Column('personalidade', sa.Text(), nullable=True),
        sa.Column('motivacoes', sa.Text(), nullable=True),
        sa.Column('segredos', sa.Text(), nullable=True),
        sa.Column('tags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('imagens', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('notas_mestre', sa.Text(), nullable=True),
        sa.Column('links', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.Column('deleted_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_npcs_nome'), 'npcs', ['nome'], unique=False)

    # Create locais table
    op.create_table(
        'locais',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('nome', sa.String(length=200), nullable=False),
        sa.Column('tipo_local', sa.String(length=100), nullable=True),
        sa.Column('descricao_curta', sa.Text(), nullable=True),
        sa.Column('descricao_detalhada', sa.Text(), nullable=True),
        sa.Column('atmosfera', sa.Text(), nullable=True),
        sa.Column('ganchos', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('tags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('imagens', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('notas_mestre', sa.Text(), nullable=True),
        sa.Column('links', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.Column('deleted_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_locais_nome'), 'locais', ['nome'], unique=False)

    # Create relacoes table (NPC relationships)
    op.create_table(
        'relacoes',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('npc_origem_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('npc_destino_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('tipo_relacao', sa.String(length=100), nullable=False),
        sa.Column('sentimento', sa.String(length=200), nullable=True),
        sa.Column('descricao', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['npc_origem_id'], ['npcs.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['npc_destino_id'], ['npcs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # Create association tables
    # pista_npc
    op.create_table(
        'pista_npc',
        sa.Column('pista_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('npc_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['npc_id'], ['npcs.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['pista_id'], ['pistas.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('pista_id', 'npc_id'),
        sa.UniqueConstraint('pista_id', 'npc_id', name='uq_pista_npc')
    )

    # pista_local
    op.create_table(
        'pista_local',
        sa.Column('pista_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('local_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['local_id'], ['locais.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['pista_id'], ['pistas.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('pista_id', 'local_id'),
        sa.UniqueConstraint('pista_id', 'local_id', name='uq_pista_local')
    )

    # npc_local
    op.create_table(
        'npc_local',
        sa.Column('npc_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('local_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['local_id'], ['locais.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['npc_id'], ['npcs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('npc_id', 'local_id'),
        sa.UniqueConstraint('npc_id', 'local_id', name='uq_npc_local')
    )


def downgrade() -> None:
    # Drop association tables
    op.drop_table('npc_local')
    op.drop_table('pista_local')
    op.drop_table('pista_npc')
    
    # Drop relacoes
    op.drop_table('relacoes')
    
    # Drop main tables
    op.drop_index(op.f('ix_locais_nome'), table_name='locais')
    op.drop_table('locais')
    
    op.drop_index(op.f('ix_npcs_nome'), table_name='npcs')
    op.drop_table('npcs')
    
    op.drop_index(op.f('ix_pistas_titulo'), table_name='pistas')
    op.drop_table('pistas')
    
    # Drop enums
    op.execute('DROP TYPE IF EXISTS tipoacao')
    op.execute('DROP TYPE IF EXISTS threshold')
    op.execute('DROP TYPE IF EXISTS statusnpc')
