"""Search utilities"""
from sqlalchemy import or_, and_, func
from sqlalchemy.orm import Query
from typing import List, Optional, Type


def build_search_query(
    base_query: Query,
    model: Type,
    search_term: str,
    fields: List[str]
) -> Query:
    """
    Build a search query that searches across multiple text fields.
    Uses ILIKE for case-insensitive matching.
    
    Args:
        base_query: Base SQLAlchemy query
        model: SQLAlchemy model class
        search_term: Term to search for
        fields: List of field names to search in
    
    Returns:
        Modified query with search filters
    """
    if not search_term:
        return base_query
    
    search_pattern = f"%{search_term}%"
    conditions = []
    
    for field_name in fields:
        if hasattr(model, field_name):
            field = getattr(model, field_name)
            conditions.append(field.ilike(search_pattern))
    
    if conditions:
        return base_query.filter(or_(*conditions))
    
    return base_query


def build_tag_filter(base_query: Query, model: Type, tags: List[str]) -> Query:
    """
    Build query filter for array field containing all specified tags.
    
    Args:
        base_query: Base SQLAlchemy query
        model: SQLAlchemy model class
        tags: List of tags that must all be present
    
    Returns:
        Modified query with tag filters
    """
    if not tags:
        return base_query
    
    if hasattr(model, 'tags'):
        for tag in tags:
            base_query = base_query.filter(model.tags.any(tag))
    
    return base_query
