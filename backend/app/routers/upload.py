"""Upload router for image handling"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from PIL import Image
import os
from datetime import datetime
from slugify import slugify
import io

from app.config import get_settings

router = APIRouter()
settings = get_settings()

ALLOWED_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
}


@router.post("")
async def upload_image(
    file: UploadFile = File(...),
    entity_type: str = Query("pistas", description="Type: pistas, npcs, or locais"),
):
    """
    Upload an image file.
    
    - Validates file type and size
    - Generates unique filename
    - Creates thumbnail automatically
    - Returns URLs for both original and thumbnail
    """
    # Validate entity type
    if entity_type not in ["pistas", "npcs", "locais"]:
        raise HTTPException(status_code=400, detail="Tipo de entidade inválido. Use: pistas, npcs, ou locais")
    
    # Validate content type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400, 
            detail=f"Formato não suportado: {file.content_type}. Use: JPEG, PNG, WebP ou GIF"
        )
    
    # Read file content
    contents = await file.read()
    
    # Validate file size
    if len(contents) > settings.max_upload_size:
        max_mb = settings.max_upload_size / (1024 * 1024)
        raise HTTPException(status_code=400, detail=f"Arquivo muito grande. Máximo: {max_mb}MB")
    
    # Generate unique filename
    ext = ALLOWED_TYPES[file.content_type]
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    original_name = file.filename.rsplit(".", 1)[0] if file.filename else "image"
    base_name = slugify(original_name, max_length=50)
    filename = f"{base_name}_{timestamp}.{ext}"
    thumb_filename = f"{base_name}_{timestamp}_thumb.{ext}"
    
    # Create directory if needed
    entity_dir = os.path.join(settings.upload_dir, entity_type)
    os.makedirs(entity_dir, exist_ok=True)
    
    # Save original image
    file_path = os.path.join(entity_dir, filename)
    with open(file_path, "wb") as f:
        f.write(contents)
    
    # Generate thumbnail
    thumb_path = os.path.join(entity_dir, thumb_filename)
    try:
        img = Image.open(io.BytesIO(contents))
        # Preserve aspect ratio
        img.thumbnail(settings.thumbnail_size, Image.Resampling.LANCZOS)
        # Handle RGBA for JPEG
        if img.mode == 'RGBA' and ext == 'jpg':
            img = img.convert('RGB')
        img.save(thumb_path, quality=85, optimize=True)
    except Exception as e:
        # If thumbnail fails, just skip it
        thumb_filename = None
    
    # Build URLs
    url = f"/uploads/{entity_type}/{filename}"
    thumb_url = f"/uploads/{entity_type}/{thumb_filename}" if thumb_filename else None
    
    return {
        "url": url,
        "thumb_url": thumb_url,
        "filename": filename,
        "size": len(contents),
        "content_type": file.content_type,
        "entity_type": entity_type
    }


@router.delete("")
async def delete_image(
    url: str = Query(..., description="URL of the image to delete"),
):
    """
    Delete an uploaded image and its thumbnail.
    """
    # Extract path from URL
    if url.startswith("/uploads/"):
        relative_path = url[9:]  # Remove /uploads/ prefix
    else:
        raise HTTPException(status_code=400, detail="URL inválida")
    
    # Build full path
    file_path = os.path.join(settings.upload_dir, relative_path)
    
    # Security check - ensure path is within upload directory
    real_path = os.path.realpath(file_path)
    upload_dir_real = os.path.realpath(settings.upload_dir)
    if not real_path.startswith(upload_dir_real):
        raise HTTPException(status_code=400, detail="Caminho inválido")
    
    # Delete main file
    if os.path.exists(file_path):
        os.remove(file_path)
    else:
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    
    # Try to delete thumbnail too
    name, ext = os.path.splitext(file_path)
    thumb_path = f"{name}_thumb{ext}"
    if os.path.exists(thumb_path):
        os.remove(thumb_path)
    
    return {"message": "Arquivo deletado com sucesso"}
