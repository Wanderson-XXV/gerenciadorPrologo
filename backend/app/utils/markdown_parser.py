"""Markdown parsing utilities"""
import frontmatter
from typing import Dict, Any, List, Optional
import re


def parse_markdown_with_frontmatter(content: str) -> Dict[str, Any]:
    """
    Parse a markdown string with YAML frontmatter.
    Returns dict with metadata and content.
    """
    try:
        doc = frontmatter.loads(content)
        return {
            "metadata": dict(doc.metadata),
            "content": doc.content.strip() if doc.content else ""
        }
    except Exception as e:
        return {
            "metadata": {},
            "content": content,
            "error": str(e)
        }


def extract_links_from_markdown(content: str) -> List[Dict[str, str]]:
    """
    Extract all links from markdown content.
    Returns list of {text, url} dicts.
    """
    # Match [text](url) pattern
    pattern = r'\[([^\]]+)\]\(([^\)]+)\)'
    matches = re.findall(pattern, content)
    
    return [
        {"titulo": text, "url": url}
        for text, url in matches
    ]


def sanitize_markdown(content: str) -> str:
    """
    Basic sanitization of markdown content.
    Removes potentially dangerous HTML but preserves markdown formatting.
    """
    # Remove script tags
    content = re.sub(r'<script[^>]*>.*?</script>', '', content, flags=re.DOTALL | re.IGNORECASE)
    
    # Remove style tags
    content = re.sub(r'<style[^>]*>.*?</style>', '', content, flags=re.DOTALL | re.IGNORECASE)
    
    # Remove on* event handlers
    content = re.sub(r'\s+on\w+\s*=\s*["\'][^"\']*["\']', '', content, flags=re.IGNORECASE)
    
    return content.strip()
