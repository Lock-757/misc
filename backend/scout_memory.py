"""
Scout Memory System - Persistent memory and learning
"""

import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
import json

logger = logging.getLogger(__name__)


class ScoutMemory:
    """Manages Scout's persistent memory across sessions"""
    
    def __init__(self, db):
        self.db = db
    
    # ============= CONVERSATION MEMORY =============
    
    async def save_message(self, session_id: str, role: str, content: str, 
                          tool_used: Optional[str] = None, metadata: Dict = None):
        """Save a conversation message"""
        doc = {
            "session_id": session_id,
            "role": role,
            "content": content,
            "tool_used": tool_used,
            "metadata": metadata or {},
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await self.db.scout_conversations.insert_one(doc)
    
    async def get_conversation_history(self, session_id: str, limit: int = 20) -> List[Dict]:
        """Get recent conversation history for a session"""
        messages = await self.db.scout_conversations.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        return list(reversed(messages))
    
    async def get_all_conversations_summary(self, limit: int = 50) -> List[Dict]:
        """Get summary of all conversations for context"""
        # Get recent messages across all sessions
        messages = await self.db.scout_conversations.find(
            {},
            {"_id": 0, "content": 1, "role": 1, "tool_used": 1, "timestamp": 1}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        return messages
    
    # ============= LEARNED PATTERNS =============
    
    async def learn_pattern(self, pattern_type: str, pattern_data: Dict):
        """Store a learned pattern (e.g., user preferences, common searches)"""
        doc = {
            "type": pattern_type,
            "data": pattern_data,
            "frequency": 1,
            "last_seen": datetime.now(timezone.utc).isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Check if pattern exists, update frequency if so
        existing = await self.db.scout_patterns.find_one({
            "type": pattern_type,
            "data": pattern_data
        })
        
        if existing:
            await self.db.scout_patterns.update_one(
                {"_id": existing["_id"]},
                {
                    "$inc": {"frequency": 1},
                    "$set": {"last_seen": datetime.now(timezone.utc).isoformat()}
                }
            )
        else:
            await self.db.scout_patterns.insert_one(doc)
    
    async def get_patterns(self, pattern_type: str = None, min_frequency: int = 1) -> List[Dict]:
        """Get learned patterns, optionally filtered by type"""
        query = {"frequency": {"$gte": min_frequency}}
        if pattern_type:
            query["type"] = pattern_type
        
        patterns = await self.db.scout_patterns.find(
            query,
            {"_id": 0}
        ).sort("frequency", -1).limit(50).to_list(50)
        return patterns
    
    # ============= USER PREFERENCES =============
    
    async def save_preference(self, key: str, value: Any):
        """Save a user preference"""
        await self.db.scout_preferences.update_one(
            {"key": key},
            {
                "$set": {
                    "value": value,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            },
            upsert=True
        )
    
    async def get_preference(self, key: str, default: Any = None) -> Any:
        """Get a user preference"""
        pref = await self.db.scout_preferences.find_one({"key": key}, {"_id": 0})
        return pref.get("value", default) if pref else default
    
    async def get_all_preferences(self) -> Dict[str, Any]:
        """Get all user preferences"""
        prefs = await self.db.scout_preferences.find({}, {"_id": 0}).to_list(100)
        return {p["key"]: p["value"] for p in prefs}
    
    # ============= CONTEXT BUILDING =============
    
    async def build_context(self, session_id: str) -> str:
        """Build rich context for Scout from memory"""
        context_parts = []
        
        # Recent conversation in this session
        recent_messages = await self.get_conversation_history(session_id, limit=10)
        if recent_messages:
            context_parts.append("Recent conversation:")
            for msg in recent_messages[-5:]:
                role = "User" if msg["role"] == "user" else "Scout"
                context_parts.append(f"  {role}: {msg['content'][:200]}...")
        
        # User preferences
        prefs = await self.get_all_preferences()
        if prefs:
            context_parts.append(f"\nUser preferences: {json.dumps(prefs)}")
        
        # Common patterns
        patterns = await self.get_patterns(min_frequency=2)
        if patterns:
            context_parts.append(f"\nLearned patterns: User frequently {', '.join([p['type'] for p in patterns[:5]])}")
        
        # Saved research summary
        niches = await self.db.saved_niches.count_documents({})
        products = await self.db.saved_product_ideas.count_documents({})
        if niches or products:
            context_parts.append(f"\nSaved research: {niches} niches, {products} product ideas")
        
        return "\n".join(context_parts) if context_parts else ""
    
    # ============= INSIGHTS =============
    
    async def get_insights(self) -> Dict:
        """Generate insights from memory"""
        # Most used tools
        tool_usage = await self.db.scout_conversations.aggregate([
            {"$match": {"tool_used": {"$ne": None}}},
            {"$group": {"_id": "$tool_used", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 5}
        ]).to_list(5)
        
        # Total interactions
        total_messages = await self.db.scout_conversations.count_documents({})
        
        # Common search terms
        search_patterns = await self.get_patterns("search_query", min_frequency=2)
        
        return {
            "total_interactions": total_messages,
            "most_used_tools": tool_usage,
            "common_searches": [p["data"] for p in search_patterns[:5]],
            "insights_generated_at": datetime.now(timezone.utc).isoformat()
        }


class ScoutSettings:
    """Manages Scout's autonomy settings"""
    
    def __init__(self, db):
        self.db = db
        self.defaults = {
            "autonomy_level": "suggest",  # suggest, auto_create, full
            "auto_create_enabled": False,
            "auto_create_requires_approval": True,
            "full_autonomy_enabled": False,
            "memory_enabled": True,
            "learning_enabled": True
        }
    
    async def get_settings(self) -> Dict:
        """Get all Scout settings"""
        settings = await self.db.scout_settings.find_one({"type": "main"}, {"_id": 0})
        if settings:
            # Merge with defaults for any missing keys
            return {**self.defaults, **settings}
        return self.defaults
    
    async def update_setting(self, key: str, value: Any) -> Dict:
        """Update a specific setting"""
        await self.db.scout_settings.update_one(
            {"type": "main"},
            {"$set": {key: value, "updated_at": datetime.now(timezone.utc).isoformat()}},
            upsert=True
        )
        return await self.get_settings()
    
    async def update_settings(self, updates: Dict) -> Dict:
        """Update multiple settings"""
        updates["updated_at"] = datetime.now(timezone.utc).isoformat()
        await self.db.scout_settings.update_one(
            {"type": "main"},
            {"$set": updates},
            upsert=True
        )
        return await self.get_settings()
