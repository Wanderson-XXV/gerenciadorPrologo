"""Import/Export services for Markdown files with YAML frontmatter"""
import yaml
import frontmatter
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime
import re

from app.models import Pista, NPC, Local


def parse_markdown_documents(content: str) -> List[Dict[str, Any]]:
    """
    Parse a markdown file that may contain multiple documents separated by ---.
    Each document has YAML frontmatter and optional markdown body.
    """
    documents = []
    
    # Split by document separator (--- on its own line between documents)
    # Pattern: newline + --- + newline (not at start)
    parts = re.split(r'\n---\n(?=[a-zA-Z])', content)
    
    for part in parts:
        part = part.strip()
        if not part:
            continue
        
        try:
            # Parse frontmatter
            if part.startswith('---'):
                doc = frontmatter.loads(part)
                data = dict(doc.metadata)
                if doc.content:
                    # If there's content after frontmatter, use it as texto_completo or descricao_detalhada
                    data['_content'] = doc.content.strip()
                documents.append(data)
            else:
                # Try to parse as single document
                doc = frontmatter.loads('---\n' + part)
                if doc.metadata:
                    data = dict(doc.metadata)
                    if doc.content:
                        data['_content'] = doc.content.strip()
                    documents.append(data)
        except Exception as e:
            # Skip malformed documents
            continue
    
    return documents


def generate_markdown_frontmatter(data: Dict[str, Any], content_field: str = None) -> str:
    """
    Generate markdown document with YAML frontmatter.
    """
    # Extract content field if specified
    content = ""
    if content_field and content_field in data:
        content = data.pop(content_field, "")
    
    # Clean data - remove None values and convert special types
    clean_data = {}
    for key, value in data.items():
        if value is None:
            continue
        if hasattr(value, 'isoformat'):  # datetime
            clean_data[key] = value.isoformat()
        elif hasattr(value, 'value'):  # enum
            clean_data[key] = value.value
        else:
            clean_data[key] = value
    
    # Generate YAML
    yaml_content = yaml.dump(clean_data, default_flow_style=False, allow_unicode=True, sort_keys=False)
    
    # Combine frontmatter and content
    result = f"---\n{yaml_content}---\n"
    if content:
        result += f"\n{content}\n"
    
    return result


# ============ PISTAS ============

def export_pistas_to_markdown(pistas: List[Pista]) -> str:
    """
    Export list of Pistas to markdown format with YAML frontmatter.
    """
    documents = []
    
    for pista in pistas:
        data = {
            "titulo": pista.titulo,
            "tipo_pista": pista.tipo_pista,
            "tipo_acao": pista.tipo_acao.value if pista.tipo_acao else None,
            "threshold": pista.threshold.value if pista.threshold else None,
            "resumo": pista.resumo,
            "tags": pista.tags if pista.tags else [],
            "defcon_minimo": pista.defcon_minimo,
            "defcon_maximo": pista.defcon_maximo,
            "gatilho_uso": pista.gatilho_uso,
            "consequencias": pista.consequencias,
            "imagem_url": pista.imagem_url,
            "notas_mestre": pista.notas_mestre,
            "links": pista.links if pista.links else [],
            "npcs": [npc.nome for npc in pista.npcs],
            "locais": [local.nome for local in pista.locais],
            "texto_completo": pista.texto_completo,
        }
        
        # Remove texto_completo from frontmatter, it goes in body
        doc = generate_markdown_frontmatter(
            {k: v for k, v in data.items() if k != 'texto_completo'},
            content_field=None
        )
        
        # Add texto_completo as body
        if pista.texto_completo:
            doc += f"\n{pista.texto_completo}\n"
        
        documents.append(doc)
    
    return "\n---\n\n".join(documents)


def import_pistas_from_markdown(db: Session, content: str) -> Dict[str, Any]:
    """
    Import Pistas from markdown content. Performs upsert by titulo.
    """
    documents = parse_markdown_documents(content)
    
    imported = 0
    updated = 0
    skipped = 0
    errors = []
    
    for i, doc in enumerate(documents):
        try:
            titulo = doc.get('titulo')
            if not titulo:
                errors.append({"index": i, "error": "Campo 'titulo' é obrigatório"})
                skipped += 1
                continue
            
            # Check if exists
            existing = db.query(Pista).filter(
                Pista.titulo == titulo,
                Pista.deleted_at.is_(None)
            ).first()
            
            # Prepare data
            pista_data = {
                "titulo": titulo,
                "tipo_pista": doc.get('tipo_pista'),
                "tipo_acao": doc.get('tipo_acao'),
                "threshold": doc.get('threshold'),
                "resumo": doc.get('resumo'),
                "texto_completo": doc.get('_content') or doc.get('texto_completo'),
                "tags": doc.get('tags', []),
                "defcon_minimo": doc.get('defcon_minimo'),
                "defcon_maximo": doc.get('defcon_maximo'),
                "gatilho_uso": doc.get('gatilho_uso'),
                "consequencias": doc.get('consequencias'),
                "imagem_url": doc.get('imagem_url'),
                "notas_mestre": doc.get('notas_mestre'),
                "links": doc.get('links', []),
            }
            
            if existing:
                # Update
                for key, value in pista_data.items():
                    if value is not None:
                        setattr(existing, key, value)
                existing.updated_at = datetime.utcnow()
                updated += 1
            else:
                # Create
                pista = Pista(**pista_data)
                db.add(pista)
                imported += 1
            
            # Resolve relationships by name
            npc_names = doc.get('npcs', [])
            local_names = doc.get('locais', [])
            
            pista_obj = existing if existing else pista
            
            if npc_names:
                npcs = db.query(NPC).filter(
                    NPC.nome.in_(npc_names),
                    NPC.deleted_at.is_(None)
                ).all()
                pista_obj.npcs = npcs
            
            if local_names:
                locais = db.query(Local).filter(
                    Local.nome.in_(local_names),
                    Local.deleted_at.is_(None)
                ).all()
                pista_obj.locais = locais
            
        except Exception as e:
            errors.append({"index": i, "error": str(e)})
            skipped += 1
    
    db.commit()
    
    return {
        "imported": imported,
        "updated": updated,
        "skipped": skipped,
        "errors": errors
    }


# ============ NPCs ============

def export_npcs_to_markdown(npcs: List[NPC]) -> str:
    """
    Export list of NPCs to markdown format with YAML frontmatter.
    """
    documents = []
    
    for npc in npcs:
        data = {
            "nome": npc.nome,
            "papel": npc.papel,
            "status": npc.status.value if npc.status else None,
            "conhecido": npc.conhecido,
            "importante": npc.importante,
            "idade_aparente": npc.idade_aparente,
            "descricao_curta": npc.descricao_curta,
            "personalidade": npc.personalidade,
            "motivacoes": npc.motivacoes,
            "segredos": npc.segredos,
            "tags": npc.tags if npc.tags else [],
            "imagens": npc.imagens if npc.imagens else [],
            "notas_mestre": npc.notas_mestre,
            "links": npc.links if npc.links else [],
            "pistas": [p.titulo for p in npc.pistas],
            "locais": [l.nome for l in npc.locais],
            "aparencia": npc.aparencia,
        }
        
        doc = generate_markdown_frontmatter(
            {k: v for k, v in data.items() if k != 'aparencia'},
            content_field=None
        )
        
        # Add aparencia as body
        if npc.aparencia:
            doc += f"\n{npc.aparencia}\n"
        
        documents.append(doc)
    
    return "\n---\n\n".join(documents)


def import_npcs_from_markdown(db: Session, content: str) -> Dict[str, Any]:
    """
    Import NPCs from markdown content. Performs upsert by nome.
    """
    documents = parse_markdown_documents(content)
    
    imported = 0
    updated = 0
    skipped = 0
    errors = []
    
    for i, doc in enumerate(documents):
        try:
            nome = doc.get('nome')
            if not nome:
                errors.append({"index": i, "error": "Campo 'nome' é obrigatório"})
                skipped += 1
                continue
            
            existing = db.query(NPC).filter(
                NPC.nome == nome,
                NPC.deleted_at.is_(None)
            ).first()
            
            npc_data = {
                "nome": nome,
                "papel": doc.get('papel'),
                "status": doc.get('status', 'vivo'),
                "conhecido": doc.get('conhecido', False),
                "importante": doc.get('importante', False),
                "idade_aparente": doc.get('idade_aparente'),
                "descricao_curta": doc.get('descricao_curta'),
                "aparencia": doc.get('_content') or doc.get('aparencia'),
                "personalidade": doc.get('personalidade'),
                "motivacoes": doc.get('motivacoes'),
                "segredos": doc.get('segredos'),
                "tags": doc.get('tags', []),
                "imagens": doc.get('imagens', []),
                "notas_mestre": doc.get('notas_mestre'),
                "links": doc.get('links', []),
            }
            
            if existing:
                for key, value in npc_data.items():
                    if value is not None:
                        setattr(existing, key, value)
                existing.updated_at = datetime.utcnow()
                updated += 1
            else:
                npc = NPC(**npc_data)
                db.add(npc)
                imported += 1
            
            npc_obj = existing if existing else npc
            
            # Resolve relationships
            pista_titles = doc.get('pistas', [])
            local_names = doc.get('locais', [])
            
            if pista_titles:
                pistas = db.query(Pista).filter(
                    Pista.titulo.in_(pista_titles),
                    Pista.deleted_at.is_(None)
                ).all()
                npc_obj.pistas = pistas
            
            if local_names:
                locais = db.query(Local).filter(
                    Local.nome.in_(local_names),
                    Local.deleted_at.is_(None)
                ).all()
                npc_obj.locais = locais
            
        except Exception as e:
            errors.append({"index": i, "error": str(e)})
            skipped += 1
    
    db.commit()
    
    return {
        "imported": imported,
        "updated": updated,
        "skipped": skipped,
        "errors": errors
    }


# ============ LOCAIS ============

def export_locais_to_markdown(locais: List[Local]) -> str:
    """
    Export list of Locais to markdown format with YAML frontmatter.
    """
    documents = []
    
    for local in locais:
        data = {
            "nome": local.nome,
            "tipo_local": local.tipo_local,
            "descricao_curta": local.descricao_curta,
            "atmosfera": local.atmosfera,
            "ganchos": local.ganchos if local.ganchos else [],
            "tags": local.tags if local.tags else [],
            "imagens": local.imagens if local.imagens else [],
            "notas_mestre": local.notas_mestre,
            "links": local.links if local.links else [],
            "pistas": [p.titulo for p in local.pistas],
            "npcs": [n.nome for n in local.npcs],
            "descricao_detalhada": local.descricao_detalhada,
        }
        
        doc = generate_markdown_frontmatter(
            {k: v for k, v in data.items() if k != 'descricao_detalhada'},
            content_field=None
        )
        
        if local.descricao_detalhada:
            doc += f"\n{local.descricao_detalhada}\n"
        
        documents.append(doc)
    
    return "\n---\n\n".join(documents)


def import_locais_from_markdown(db: Session, content: str) -> Dict[str, Any]:
    """
    Import Locais from markdown content. Performs upsert by nome.
    """
    documents = parse_markdown_documents(content)
    
    imported = 0
    updated = 0
    skipped = 0
    errors = []
    
    for i, doc in enumerate(documents):
        try:
            nome = doc.get('nome')
            if not nome:
                errors.append({"index": i, "error": "Campo 'nome' é obrigatório"})
                skipped += 1
                continue
            
            existing = db.query(Local).filter(
                Local.nome == nome,
                Local.deleted_at.is_(None)
            ).first()
            
            local_data = {
                "nome": nome,
                "tipo_local": doc.get('tipo_local'),
                "descricao_curta": doc.get('descricao_curta'),
                "descricao_detalhada": doc.get('_content') or doc.get('descricao_detalhada'),
                "atmosfera": doc.get('atmosfera'),
                "ganchos": doc.get('ganchos', []),
                "tags": doc.get('tags', []),
                "imagens": doc.get('imagens', []),
                "notas_mestre": doc.get('notas_mestre'),
                "links": doc.get('links', []),
            }
            
            if existing:
                for key, value in local_data.items():
                    if value is not None:
                        setattr(existing, key, value)
                existing.updated_at = datetime.utcnow()
                updated += 1
            else:
                local = Local(**local_data)
                db.add(local)
                imported += 1
            
            local_obj = existing if existing else local
            
            # Resolve relationships
            pista_titles = doc.get('pistas', [])
            npc_names = doc.get('npcs', [])
            
            if pista_titles:
                pistas = db.query(Pista).filter(
                    Pista.titulo.in_(pista_titles),
                    Pista.deleted_at.is_(None)
                ).all()
                local_obj.pistas = pistas
            
            if npc_names:
                npcs = db.query(NPC).filter(
                    NPC.nome.in_(npc_names),
                    NPC.deleted_at.is_(None)
                ).all()
                local_obj.npcs = npcs
            
        except Exception as e:
            errors.append({"index": i, "error": str(e)})
            skipped += 1
    
    db.commit()
    
    return {
        "imported": imported,
        "updated": updated,
        "skipped": skipped,
        "errors": errors
    }
