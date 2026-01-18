"""Utility endpoints: search and stats"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from typing import Optional, List

from app.database import get_db
from app.models import Pista, NPC, Local
from app.schemas.common import SearchResponse, StatsResponse

router = APIRouter()


@router.get("/search", response_model=SearchResponse)
async def global_search(
    q: str = Query(..., min_length=1, description="Search query"),
    entities: Optional[str] = Query("pistas,npcs,locais", description="Comma-separated list of entities to search"),
    limit: int = Query(10, ge=1, le=50, description="Max results per entity"),
    db: Session = Depends(get_db),
):
    """
    Global search across all entities.
    
    Searches in:
    - Pistas: titulo, resumo, texto_completo, notas_mestre
    - NPCs: nome, descricao_curta, aparencia, personalidade
    - Locais: nome, descricao_curta, descricao_detalhada, atmosfera
    """
    entity_list = [e.strip().lower() for e in entities.split(",")]
    search_term = f"%{q}%"
    
    results = {
        "pistas": [],
        "npcs": [],
        "locais": []
    }
    
    # Search Pistas
    if "pistas" in entity_list:
        pistas = db.query(Pista).filter(
            Pista.deleted_at.is_(None),
            or_(
                Pista.titulo.ilike(search_term),
                Pista.resumo.ilike(search_term),
                Pista.texto_completo.ilike(search_term),
                Pista.notas_mestre.ilike(search_term)
            )
        ).limit(limit).all()
        
        for p in pistas:
            # Calculate simple relevance based on title match
            relevance = 1.0 if q.lower() in (p.titulo or "").lower() else 0.5
            results["pistas"].append({
                "id": p.id,
                "entity_type": "pista",
                "titulo": p.titulo,
                "resumo": p.resumo[:200] if p.resumo else None,
                "relevance": relevance
            })
    
    # Search NPCs
    if "npcs" in entity_list:
        npcs = db.query(NPC).filter(
            NPC.deleted_at.is_(None),
            or_(
                NPC.nome.ilike(search_term),
                NPC.descricao_curta.ilike(search_term),
                NPC.aparencia.ilike(search_term),
                NPC.personalidade.ilike(search_term)
            )
        ).limit(limit).all()
        
        for n in npcs:
            relevance = 1.0 if q.lower() in (n.nome or "").lower() else 0.5
            results["npcs"].append({
                "id": n.id,
                "entity_type": "npc",
                "nome": n.nome,
                "descricao_curta": n.descricao_curta[:200] if n.descricao_curta else None,
                "relevance": relevance
            })
    
    # Search Locais
    if "locais" in entity_list:
        locais = db.query(Local).filter(
            Local.deleted_at.is_(None),
            or_(
                Local.nome.ilike(search_term),
                Local.descricao_curta.ilike(search_term),
                Local.descricao_detalhada.ilike(search_term),
                Local.atmosfera.ilike(search_term)
            )
        ).limit(limit).all()
        
        for l in locais:
            relevance = 1.0 if q.lower() in (l.nome or "").lower() else 0.5
            results["locais"].append({
                "id": l.id,
                "entity_type": "local",
                "nome": l.nome,
                "descricao_curta": l.descricao_curta[:200] if l.descricao_curta else None,
                "relevance": relevance
            })
    
    # Sort each by relevance
    for key in results:
        results[key] = sorted(results[key], key=lambda x: x.get("relevance", 0), reverse=True)
    
    return {
        "query": q,
        "results": results
    }


@router.get("/stats", response_model=StatsResponse)
async def get_stats(db: Session = Depends(get_db)):
    """
    Get statistics about all entities in the database.
    """
    # Pistas stats
    pistas_total = db.query(func.count(Pista.id)).filter(Pista.deleted_at.is_(None)).scalar()
    
    pistas_by_tipo_pista = dict(
        db.query(Pista.tipo_pista, func.count(Pista.id))
        .filter(Pista.deleted_at.is_(None), Pista.tipo_pista.isnot(None))
        .group_by(Pista.tipo_pista)
        .all()
    )
    
    pistas_by_tipo_acao = dict(
        db.query(Pista.tipo_acao, func.count(Pista.id))
        .filter(Pista.deleted_at.is_(None), Pista.tipo_acao.isnot(None))
        .group_by(Pista.tipo_acao)
        .all()
    )
    
    pistas_by_threshold = dict(
        db.query(Pista.threshold, func.count(Pista.id))
        .filter(Pista.deleted_at.is_(None), Pista.threshold.isnot(None))
        .group_by(Pista.threshold)
        .all()
    )
    
    # NPCs stats
    npcs_total = db.query(func.count(NPC.id)).filter(NPC.deleted_at.is_(None)).scalar()
    
    npcs_by_status = dict(
        db.query(NPC.status, func.count(NPC.id))
        .filter(NPC.deleted_at.is_(None))
        .group_by(NPC.status)
        .all()
    )
    
    npcs_conhecidos = db.query(func.count(NPC.id)).filter(
        NPC.deleted_at.is_(None),
        NPC.conhecido == True
    ).scalar()
    
    npcs_importantes = db.query(func.count(NPC.id)).filter(
        NPC.deleted_at.is_(None),
        NPC.importante == True
    ).scalar()
    
    # Locais stats
    locais_total = db.query(func.count(Local.id)).filter(Local.deleted_at.is_(None)).scalar()
    
    locais_by_tipo = dict(
        db.query(Local.tipo_local, func.count(Local.id))
        .filter(Local.deleted_at.is_(None), Local.tipo_local.isnot(None))
        .group_by(Local.tipo_local)
        .all()
    )
    
    return {
        "pistas": {
            "total": pistas_total,
            "por_tipo_pista": pistas_by_tipo_pista,
            "por_tipo_acao": {str(k): v for k, v in pistas_by_tipo_acao.items()},
            "por_threshold": {str(k): v for k, v in pistas_by_threshold.items()}
        },
        "npcs": {
            "total": npcs_total,
            "por_status": {str(k): v for k, v in npcs_by_status.items()},
            "conhecidos": npcs_conhecidos,
            "importantes": npcs_importantes
        },
        "locais": {
            "total": locais_total,
            "por_tipo": locais_by_tipo
        }
    }
