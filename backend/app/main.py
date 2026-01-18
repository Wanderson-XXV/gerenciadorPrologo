"""Main FastAPI application"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.config import get_settings
from app.routers import pistas, npcs, locais, upload, utils
from app.database import engine, Base

settings = get_settings()

# Create tables (in production, use Alembic migrations)
# Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RPG Campaign Manager API",
    description="Backend para gerenciamento de Pistas, NPCs e Locais de campanha de RPG",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins + ["*"],  # Allow all in dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# Include routers
app.include_router(pistas.router, prefix="/api/v1/pistas", tags=["Pistas"])
app.include_router(npcs.router, prefix="/api/v1/npcs", tags=["NPCs"])
app.include_router(locais.router, prefix="/api/v1/locais", tags=["Locais"])
app.include_router(upload.router, prefix="/api/v1/upload", tags=["Upload"])
app.include_router(utils.router, prefix="/api/v1", tags=["Utils"])


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint with API information"""
    return {
        "name": "RPG Campaign Manager API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "pistas": "/api/v1/pistas",
            "npcs": "/api/v1/npcs",
            "locais": "/api/v1/locais",
            "upload": "/api/v1/upload",
            "search": "/api/v1/search",
            "stats": "/api/v1/stats"
        }
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
