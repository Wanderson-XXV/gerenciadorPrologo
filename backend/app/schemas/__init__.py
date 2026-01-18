"""Pydantic schemas for API validation and serialization"""
from app.schemas.common import PaginatedResponse, Link
from app.schemas.pista import (
    PistaCreate, PistaUpdate, PistaResponse, PistaListResponse,
    PistaSummary, TipoAcaoEnum, ThresholdEnum
)
from app.schemas.npc import (
    NPCCreate, NPCUpdate, NPCResponse, NPCListResponse,
    NPCSummary, StatusNPCEnum, RelacaoCreate, RelacaoResponse
)
from app.schemas.local import (
    LocalCreate, LocalUpdate, LocalResponse, LocalListResponse,
    LocalSummary
)

__all__ = [
    # Common
    "PaginatedResponse",
    "Link",
    # Pista
    "PistaCreate",
    "PistaUpdate",
    "PistaResponse",
    "PistaListResponse",
    "PistaSummary",
    "TipoAcaoEnum",
    "ThresholdEnum",
    # NPC
    "NPCCreate",
    "NPCUpdate",
    "NPCResponse",
    "NPCListResponse",
    "NPCSummary",
    "StatusNPCEnum",
    "RelacaoCreate",
    "RelacaoResponse",
    # Local
    "LocalCreate",
    "LocalUpdate",
    "LocalResponse",
    "LocalListResponse",
    "LocalSummary",
]
