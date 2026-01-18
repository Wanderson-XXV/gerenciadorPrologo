"""Image service for handling uploads and thumbnails"""
from PIL import Image
import os
from datetime import datetime
from slugify import slugify
import io
from typing import Optional, Tuple

from app.config import get_settings

settings = get_settings()


class ImageService:
    """Service for handling image uploads and processing"""
    
    ALLOWED_TYPES = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "image/gif": "gif",
    }
    
    @staticmethod
    def validate_image(content: bytes, content_type: str) -> Tuple[bool, str]:
        """
        Validate image content and type.
        Returns (is_valid, error_message)
        """
        if content_type not in ImageService.ALLOWED_TYPES:
            return False, f"Formato não suportado: {content_type}"
        
        if len(content) > settings.max_upload_size:
            max_mb = settings.max_upload_size / (1024 * 1024)
            return False, f"Arquivo muito grande. Máximo: {max_mb}MB"
        
        return True, ""
    
    @staticmethod
    def generate_filename(original_name: str, content_type: str) -> str:
        """
        Generate unique filename based on original name and timestamp.
        """
        ext = ImageService.ALLOWED_TYPES.get(content_type, "jpg")
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        base_name = slugify(original_name.rsplit(".", 1)[0] if original_name else "image", max_length=50)
        return f"{base_name}_{timestamp}.{ext}"
    
    @staticmethod
    def save_image(
        content: bytes,
        entity_type: str,
        filename: str,
        create_thumbnail: bool = True
    ) -> Tuple[str, Optional[str]]:
        """
        Save image and optionally create thumbnail.
        Returns (url, thumb_url)
        """
        # Create directory
        entity_dir = os.path.join(settings.upload_dir, entity_type)
        os.makedirs(entity_dir, exist_ok=True)
        
        # Save original
        file_path = os.path.join(entity_dir, filename)
        with open(file_path, "wb") as f:
            f.write(content)
        
        url = f"/uploads/{entity_type}/{filename}"
        thumb_url = None
        
        # Create thumbnail
        if create_thumbnail:
            name, ext = os.path.splitext(filename)
            thumb_filename = f"{name}_thumb{ext}"
            thumb_path = os.path.join(entity_dir, thumb_filename)
            
            try:
                img = Image.open(io.BytesIO(content))
                img.thumbnail(settings.thumbnail_size, Image.Resampling.LANCZOS)
                
                if img.mode == 'RGBA' and ext.lower() in ['.jpg', '.jpeg']:
                    img = img.convert('RGB')
                
                img.save(thumb_path, quality=85, optimize=True)
                thumb_url = f"/uploads/{entity_type}/{thumb_filename}"
            except Exception:
                pass  # Skip thumbnail on error
        
        return url, thumb_url
    
    @staticmethod
    def delete_image(url: str) -> bool:
        """
        Delete image and its thumbnail.
        Returns True if successful.
        """
        if not url.startswith("/uploads/"):
            return False
        
        relative_path = url[9:]  # Remove /uploads/ prefix
        file_path = os.path.join(settings.upload_dir, relative_path)
        
        # Security check
        real_path = os.path.realpath(file_path)
        upload_dir_real = os.path.realpath(settings.upload_dir)
        if not real_path.startswith(upload_dir_real):
            return False
        
        # Delete main file
        if os.path.exists(file_path):
            os.remove(file_path)
        
        # Delete thumbnail
        name, ext = os.path.splitext(file_path)
        thumb_path = f"{name}_thumb{ext}"
        if os.path.exists(thumb_path):
            os.remove(thumb_path)
        
        return True
