"""
Scout Tool Evolution System - Self-evolving tools with controlled autonomy
"""

import logging
import json
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
import uuid

logger = logging.getLogger(__name__)


# Base tool template for creating new tools
TOOL_TEMPLATE = {
    "id": "",
    "name": "",
    "description": "",
    "parameters": [],
    "category": "custom",
    "code_template": "",
    "enabled": False,  # Disabled by default until approved
    "approval_status": "pending",  # pending, approved, rejected
    "created_by": "scout",  # scout or user
    "created_at": "",
    "approved_at": None,
    "usage_count": 0
}


class ToolEvolution:
    """Manages Scout's ability to create and evolve tools"""
    
    def __init__(self, db):
        self.db = db
    
    # ============= TOOL CREATION =============
    
    async def propose_tool(self, name: str, description: str, parameters: List[Dict],
                          reason: str, code_template: str = None) -> Dict:
        """Scout proposes a new tool (suggest mode)"""
        tool = {
            **TOOL_TEMPLATE,
            "id": str(uuid.uuid4())[:8],
            "name": name,
            "description": description,
            "parameters": parameters,
            "code_template": code_template or self._generate_code_template(name, parameters),
            "reason": reason,
            "enabled": False,
            "approval_status": "pending",
            "created_by": "scout",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await self.db.scout_custom_tools.insert_one(tool)
        
        return {
            "tool_id": tool["id"],
            "name": name,
            "status": "proposed",
            "message": f"I've proposed a new tool: '{name}'. It needs your approval to activate.",
            "tool": tool
        }
    
    async def auto_create_tool(self, name: str, description: str, parameters: List[Dict],
                               reason: str, auto_approve: bool = False) -> Dict:
        """Scout auto-creates a tool (auto_create mode)"""
        tool = {
            **TOOL_TEMPLATE,
            "id": str(uuid.uuid4())[:8],
            "name": name,
            "description": description,
            "parameters": parameters,
            "code_template": self._generate_code_template(name, parameters),
            "reason": reason,
            "enabled": auto_approve,  # Only enabled if auto-approve is on
            "approval_status": "auto_created" if not auto_approve else "auto_approved",
            "created_by": "scout_auto",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await self.db.scout_custom_tools.insert_one(tool)
        
        if auto_approve:
            return {
                "tool_id": tool["id"],
                "name": name,
                "status": "created_and_active",
                "message": f"I've created and activated a new tool: '{name}'.",
                "tool": tool
            }
        else:
            return {
                "tool_id": tool["id"],
                "name": name,
                "status": "created_pending_approval",
                "message": f"I've created a new tool: '{name}'. It's ready but needs your approval to activate.",
                "tool": tool
            }
    
    def _generate_code_template(self, name: str, parameters: List[Dict]) -> str:
        """Generate a code template for the tool"""
        params_str = ", ".join([p.get("name", "param") for p in parameters])
        return f'''async def _tool_{name}(self, params: Dict) -> Dict:
    """Auto-generated tool: {name}"""
    # Parameters: {params_str}
    # TODO: Implement tool logic
    return {{"status": "executed", "tool": "{name}"}}
'''
    
    # ============= TOOL APPROVAL =============
    
    async def approve_tool(self, tool_id: str) -> Dict:
        """Approve and enable a pending tool"""
        result = await self.db.scout_custom_tools.update_one(
            {"id": tool_id},
            {
                "$set": {
                    "enabled": True,
                    "approval_status": "approved",
                    "approved_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            tool = await self.db.scout_custom_tools.find_one({"id": tool_id}, {"_id": 0})
            return {"success": True, "message": f"Tool '{tool['name']}' is now active!", "tool": tool}
        return {"success": False, "message": "Tool not found"}
    
    async def reject_tool(self, tool_id: str, reason: str = None) -> Dict:
        """Reject a pending tool"""
        result = await self.db.scout_custom_tools.update_one(
            {"id": tool_id},
            {
                "$set": {
                    "enabled": False,
                    "approval_status": "rejected",
                    "rejection_reason": reason,
                    "rejected_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        if result.modified_count > 0:
            return {"success": True, "message": "Tool rejected"}
        return {"success": False, "message": "Tool not found"}
    
    async def toggle_tool(self, tool_id: str, enabled: bool) -> Dict:
        """Enable or disable a tool"""
        result = await self.db.scout_custom_tools.update_one(
            {"id": tool_id},
            {"$set": {"enabled": enabled}}
        )
        
        if result.modified_count > 0:
            status = "enabled" if enabled else "disabled"
            return {"success": True, "message": f"Tool {status}"}
        return {"success": False, "message": "Tool not found"}
    
    # ============= TOOL MANAGEMENT =============
    
    async def get_pending_tools(self) -> List[Dict]:
        """Get all tools pending approval"""
        tools = await self.db.scout_custom_tools.find(
            {"approval_status": {"$in": ["pending", "auto_created"]}},
            {"_id": 0}
        ).to_list(50)
        return tools
    
    async def get_active_tools(self) -> List[Dict]:
        """Get all enabled custom tools"""
        tools = await self.db.scout_custom_tools.find(
            {"enabled": True},
            {"_id": 0}
        ).to_list(50)
        return tools
    
    async def get_all_custom_tools(self) -> List[Dict]:
        """Get all custom tools"""
        tools = await self.db.scout_custom_tools.find({}, {"_id": 0}).to_list(100)
        return tools
    
    async def delete_tool(self, tool_id: str) -> Dict:
        """Delete a custom tool"""
        result = await self.db.scout_custom_tools.delete_one({"id": tool_id})
        if result.deleted_count > 0:
            return {"success": True, "message": "Tool deleted"}
        return {"success": False, "message": "Tool not found"}
    
    # ============= TOOL EVOLUTION LOGIC =============
    
    async def analyze_for_new_tools(self, memory) -> Optional[Dict]:
        """Analyze usage patterns and suggest new tools"""
        # Get patterns from memory
        patterns = await memory.get_patterns(min_frequency=3)
        existing_tools = await self.get_all_custom_tools()
        existing_names = [t["name"] for t in existing_tools]
        
        suggestions = []
        
        for pattern in patterns:
            if pattern["type"] == "search_query":
                # Frequent search -> create specialized search tool
                query = pattern["data"].get("query", "")
                tool_name = f"search_{query.replace(' ', '_').lower()[:20]}"
                
                if tool_name not in existing_names:
                    suggestions.append({
                        "name": tool_name,
                        "description": f"Quick search for '{query}' based on your frequent searches",
                        "parameters": [{"name": "max_results", "type": "int", "default": 5}],
                        "reason": f"You've searched for '{query}' {pattern['frequency']} times"
                    })
            
            elif pattern["type"] == "niche_interest":
                # Frequent niche -> create niche monitor
                niche = pattern["data"].get("niche", "")
                tool_name = f"monitor_{niche.replace(' ', '_').lower()[:20]}"
                
                if tool_name not in existing_names:
                    suggestions.append({
                        "name": tool_name,
                        "description": f"Monitor trends and competition in '{niche}'",
                        "parameters": [],
                        "reason": f"You're very interested in the '{niche}' niche"
                    })
        
        return suggestions[:3] if suggestions else None  # Max 3 suggestions at a time
    
    async def record_tool_usage(self, tool_name: str):
        """Record when a tool is used"""
        await self.db.scout_custom_tools.update_one(
            {"name": tool_name},
            {"$inc": {"usage_count": 1}}
        )


class FullAutonomyGuard:
    """Safety guard for full autonomy mode"""
    
    DANGEROUS_ACTIONS = [
        "delete_all",
        "modify_settings",
        "create_workflow",
        "auto_execute",
        "bulk_operation"
    ]
    
    @staticmethod
    def requires_confirmation(action: str) -> bool:
        """Check if an action requires user confirmation"""
        return any(danger in action.lower() for danger in FullAutonomyGuard.DANGEROUS_ACTIONS)
    
    @staticmethod
    def generate_confirmation_request(action: str, details: Dict) -> Dict:
        """Generate a confirmation request for the user"""
        return {
            "requires_confirmation": True,
            "action": action,
            "details": details,
            "message": f"I'd like to {action}. This is a significant action - are you sure?",
            "confirm_id": str(uuid.uuid4())[:8]
        }
