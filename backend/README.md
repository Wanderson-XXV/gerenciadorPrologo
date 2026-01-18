# RPG Campaign Manager - Backend API

Backend FastAPI + PostgreSQL para gerenciamento de **Pistas**, **NPCs** e **Locais** de uma campanha de RPG.

## 🚀 Quick Start

### Com Docker (Recomendado)

```bash
# 1. Clonar/entrar no diretório
cd rpg_backend

# 2. Iniciar os containers
docker-compose up -d

# 3. Executar as migrações
docker-compose exec backend alembic upgrade head

# 4. Acessar a API
# Documentação: http://localhost:8000/docs
# API: http://localhost:8000/api/v1/
```

### Sem Docker

```bash
# 1. Criar ambiente virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# 2. Instalar dependências
pip install -r requirements.txt

# 3. Configurar PostgreSQL e .env
cp .env.example .env
# Editar .env com suas configurações

# 4. Rodar migrações
alembic upgrade head

# 5. Iniciar servidor
uvicorn app.main:app --reload
```

## 📚 Documentação da API

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔧 Endpoints Principais

### Pistas

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/v1/pistas` | Listar pistas (com filtros e paginação) |
| GET | `/api/v1/pistas/{id}` | Detalhes de uma pista |
| POST | `/api/v1/pistas` | Criar nova pista |
| PUT | `/api/v1/pistas/{id}` | Atualizar pista |
| DELETE | `/api/v1/pistas/{id}` | Deletar pista (soft delete) |
| POST | `/api/v1/pistas/{id}/npcs/{npc_id}` | Associar NPC |
| DELETE | `/api/v1/pistas/{id}/npcs/{npc_id}` | Desassociar NPC |
| POST | `/api/v1/pistas/{id}/locais/{local_id}` | Associar Local |
| DELETE | `/api/v1/pistas/{id}/locais/{local_id}` | Desassociar Local |
| POST | `/api/v1/pistas/import` | Importar de Markdown |
| GET | `/api/v1/pistas/export` | Exportar para Markdown |

### NPCs

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/v1/npcs` | Listar NPCs |
| GET | `/api/v1/npcs/{id}` | Detalhes de um NPC |
| POST | `/api/v1/npcs` | Criar novo NPC |
| PUT | `/api/v1/npcs/{id}` | Atualizar NPC |
| DELETE | `/api/v1/npcs/{id}` | Deletar NPC |
| POST | `/api/v1/npcs/{id}/relacoes` | Criar relação entre NPCs |
| GET | `/api/v1/npcs/{id}/relacoes` | Listar relações do NPC |
| POST | `/api/v1/npcs/import` | Importar de Markdown |
| GET | `/api/v1/npcs/export` | Exportar para Markdown |

### Locais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/v1/locais` | Listar locais |
| GET | `/api/v1/locais/{id}` | Detalhes de um local |
| POST | `/api/v1/locais` | Criar novo local |
| PUT | `/api/v1/locais/{id}` | Atualizar local |
| DELETE | `/api/v1/locais/{id}` | Deletar local |
| POST | `/api/v1/locais/import` | Importar de Markdown |
| GET | `/api/v1/locais/export` | Exportar para Markdown |

### Utilitários

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/v1/upload` | Upload de imagem |
| GET | `/api/v1/search?q=termo` | Busca global |
| GET | `/api/v1/stats` | Estatísticas |

## 🔍 Filtros e Paginação

### Paginação Flexível

```bash
# Padrão: 100 itens por página
GET /api/v1/pistas?page=1&limit=100

# Buscar todos (até 10000)
GET /api/v1/pistas?limit=all

# Limite alto
GET /api/v1/pistas?limit=1000
```

### Filtros para Pistas

```bash
# Por tipo de ação
GET /api/v1/pistas?tipo_acao=investigacao

# Por threshold
GET /api/v1/pistas?threshold=critica

# Por tags (múltiplas)
GET /api/v1/pistas?tags=tema:terror,npc:aldeoes

# Por DEFCON
GET /api/v1/pistas?defcon_min=2&defcon_max=4

# Busca textual
GET /api/v1/pistas?search=cemitério

# Por NPC relacionado
GET /api/v1/pistas?npc_id=uuid-do-npc
```

### Filtros para NPCs

```bash
# Por status
GET /api/v1/npcs?status=vivo

# NPCs conhecidos
GET /api/v1/npcs?conhecido=true

# NPCs importantes
GET /api/v1/npcs?importante=true

# Por papel
GET /api/v1/npcs?papel=mentor
```

## 📝 Formato de Dados

### Criar Pista

```json
{
  "titulo": "Sussurros na Névoa",
  "tipo_pista": "social",
  "tipo_acao": "interacao_social",
  "threshold": "simples",
  "resumo": "Os aldeões relatam vozes na névoa perto do cemitério.",
  "texto_completo": "À noite, próximo ao cemitério...\n\n**Markdown é suportado!**",
  "tags": ["npc:aldeoes", "local:cemiterio", "tema:terror"],
  "defcon_minimo": 1,
  "defcon_maximo": 3,
  "gatilho_uso": "Use quando os jogadores explorarem o cemitério",
  "consequencias": "Se seguirem a voz...",
  "links": [
    {"titulo": "Soundtrack", "url": "https://youtube.com/...", "tipo": "soundtrack"}
  ],
  "npc_ids": ["uuid-do-npc"],
  "local_ids": ["uuid-do-local"]
}
```

### Criar NPC

```json
{
  "nome": "Padre Alrik von Dorr",
  "papel": "mentor_duvidoso",
  "status": "vivo",
  "conhecido": true,
  "importante": true,
  "idade_aparente": 55,
  "descricao_curta": "Um padre cansado, com olheiras fundas e fé rachada.",
  "aparencia": "Batina gasta, colar com símbolo da deusa rachado...",
  "personalidade": "Cínico, mas ainda quer acreditar...",
  "motivacoes": "Manter a vila minimamente funcional",
  "segredos": "Já participou de um ritual proibido",
  "tags": ["papel:religioso", "tema:culpa"],
  "imagens": ["/uploads/npcs/alrik.jpg"],
  "links": [
    {"titulo": "Voice Reference", "url": "https://...", "tipo": "reference"}
  ]
}
```

### Criar Local

```json
{
  "nome": "Cemitério da Vila",
  "tipo_local": "cemiterio",
  "descricao_curta": "Um cemitério pequeno, cercado por neblina persistente.",
  "descricao_detalhada": "Túmulos antigos, alguns afundados na terra...",
  "atmosfera": "Frio úmido, sensação de estar sendo observado.",
  "ganchos": [
    "Os aldeões evitam passar perto à noite.",
    "Um túmulo recente não aparece nos registros."
  ],
  "tags": ["ano:1", "tema:terror"],
  "links": [
    {"titulo": "Ambient Sound", "url": "https://...", "tipo": "soundtrack"}
  ]
}
```

## 📥 Import/Export Markdown

### Formato de Arquivo para Importação

```markdown
---
titulo: Sussurros na Névoa
tipo_pista: social
tipo_acao: interacao_social
threshold: simples
resumo: Os aldeões relatam vozes na névoa perto do cemitério.
tags:
  - npc:aldeoes
  - local:cemiterio
defcon_minimo: 1
defcon_maximo: 3
npcs:
  - Padre Alrik
locais:
  - Cemitério da Vila
---

À noite, próximo ao cemitério, alguns aldeões afirmam ouvir vozes 
chamando seus nomes na névoa.

**Nota:** Este texto suporta Markdown!

---

titulo: Outra Pista
...
```

### Importar via API

```bash
curl -X POST "http://localhost:8000/api/v1/pistas/import" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@minhas_pistas.md"
```

### Exportar via API

```bash
curl "http://localhost:8000/api/v1/pistas/export" -o pistas_backup.md
```

## 🖼️ Upload de Imagens

```bash
curl -X POST "http://localhost:8000/api/v1/upload?entity_type=npcs" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@padre_alrik.jpg"
```

Resposta:
```json
{
  "url": "/uploads/npcs/padre-alrik_20260118_103045.jpg",
  "thumb_url": "/uploads/npcs/padre-alrik_20260118_103045_thumb.jpg",
  "filename": "padre-alrik_20260118_103045.jpg",
  "size": 245678
}
```

## 🔗 Relacionamentos

### Relacionamentos Bidirecionais Automáticos

Quando você associa um NPC a uma Pista:
- A Pista lista o NPC em `npcs`
- O NPC lista a Pista em `pistas`

Ambos os lados são atualizados automaticamente!

### Criar Relação entre NPCs

```bash
curl -X POST "http://localhost:8000/api/v1/npcs/{npc_id}/relacoes" \
  -H "Content-Type: application/json" \
  -d '{
    "npc_destino_id": "uuid-da-paladina",
    "tipo_relacao": "orientador",
    "sentimento": "culpa e esperança",
    "descricao": "Alrik tenta guiar a paladina..."
  }'
```

## 🛠️ Comandos Úteis

```bash
# Logs do backend
docker-compose logs -f backend

# Acessar banco de dados
docker-compose exec db psql -U rpguser -d rpg_campaign

# Criar nova migração
docker-compose exec backend alembic revision --autogenerate -m "descrição"

# Aplicar migrações
docker-compose exec backend alembic upgrade head

# Reverter última migração
docker-compose exec backend alembic downgrade -1

# Reiniciar tudo
docker-compose down -v && docker-compose up -d

# Rebuild após mudanças
docker-compose up -d --build
```

## 📊 Enums Disponíveis

### tipo_acao (Pistas)
- `interacao_social`
- `exploracao`
- `arcanismo`
- `investigacao`

### threshold (Pistas)
- `simples`
- `media`
- `expertise`
- `critica`

### status (NPCs)
- `vivo`
- `morto`
- `desconhecido`

## 🏗️ Estrutura do Projeto

```
rpg_backend/
├── docker-compose.yml
├── Dockerfile
├── requirements.txt
├── .env
├── alembic.ini
├── README.md
├── alembic/
│   ├── env.py
│   └── versions/
├── uploads/
│   ├── pistas/
│   ├── npcs/
│   └── locais/
└── app/
    ├── main.py
    ├── config.py
    ├── database.py
    ├── models/
    │   ├── pista.py
    │   ├── npc.py
    │   ├── local.py
    │   └── associations.py
    ├── schemas/
    │   ├── pista.py
    │   ├── npc.py
    │   ├── local.py
    │   └── common.py
    ├── routers/
    │   ├── pistas.py
    │   ├── npcs.py
    │   ├── locais.py
    │   ├── upload.py
    │   └── utils.py
    ├── services/
    │   ├── import_export.py
    │   └── image_service.py
    └── utils/
        ├── markdown_parser.py
        └── search.py
```

## 📄 Licença

MIT License
