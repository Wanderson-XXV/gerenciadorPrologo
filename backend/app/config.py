"""Application configuration"""
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Database
    database_url: str = "postgresql://rpguser:rpgpassword123@db:5432/rpg_campaign"
    
    # Upload settings
    upload_dir: str = "/app/uploads"
    max_upload_size: int = 5 * 1024 * 1024  # 5MB
    allowed_image_extensions: List[str] = ["jpg", "jpeg", "png", "webp", "gif"]
    thumbnail_size: tuple = (200, 200)
    
    # CORS
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    
    # Pagination
    default_page_limit: int = 100
    max_page_limit: int = 10000  # Very high limit to allow "all" behavior
    
    class Config:
        env_file = ".env"
        extra = "allow"
    
    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",")]


@lru_cache()
def get_settings() -> Settings:
    return Settings()
