"""
Etsy API Integration - Connect to real Etsy store data
Requires: ETSY_API_KEY and ETSY_REDIRECT_URI in .env
User must complete OAuth flow to connect their shop
"""

import os
import secrets
import hashlib
import base64
import time
import logging
import httpx
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List
from urllib.parse import urlencode

logger = logging.getLogger(__name__)

class EtsyOAuth:
    """Handles Etsy OAuth 2.0 with PKCE"""
    
    AUTH_URL = "https://www.etsy.com/oauth/connect"
    TOKEN_URL = "https://api.etsy.com/v3/public/oauth/token"
    
    def __init__(self, client_id: str, redirect_uri: str):
        self.client_id = client_id
        self.redirect_uri = redirect_uri
        self._pending_verifiers: Dict[str, str] = {}  # state -> verifier
    
    def generate_pkce_pair(self) -> tuple:
        """Generate PKCE code verifier and challenge"""
        code_verifier = base64.urlsafe_b64encode(
            secrets.token_bytes(32)
        ).decode('utf-8').rstrip('=')
        
        code_challenge = base64.urlsafe_b64encode(
            hashlib.sha256(code_verifier.encode('utf-8')).digest()
        ).decode('utf-8').rstrip('=')
        
        return code_verifier, code_challenge
    
    def get_authorization_url(self, scopes: List[str] = None) -> Dict[str, str]:
        """Generate OAuth authorization URL"""
        if scopes is None:
            scopes = [
                "shops_r",      # Read shop info
                "listings_r",   # Read listings
                "listings_w",   # Write listings
                "transactions_r" # Read transactions/receipts
            ]
        
        code_verifier, code_challenge = self.generate_pkce_pair()
        state = secrets.token_urlsafe(32)
        
        # Store verifier for later token exchange
        self._pending_verifiers[state] = code_verifier
        
        params = {
            'response_type': 'code',
            'client_id': self.client_id,
            'redirect_uri': self.redirect_uri,
            'scope': ' '.join(scopes),
            'state': state,
            'code_challenge': code_challenge,
            'code_challenge_method': 'S256'
        }
        
        auth_url = f"{self.AUTH_URL}?{urlencode(params)}"
        
        return {
            "authorization_url": auth_url,
            "state": state,
            "scopes": scopes
        }
    
    async def exchange_code(self, code: str, state: str) -> Dict[str, Any]:
        """Exchange authorization code for access token"""
        code_verifier = self._pending_verifiers.pop(state, None)
        if not code_verifier:
            raise ValueError("Invalid state parameter - possible CSRF attack")
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.TOKEN_URL,
                data={
                    'grant_type': 'authorization_code',
                    'client_id': self.client_id,
                    'redirect_uri': self.redirect_uri,
                    'code': code,
                    'code_verifier': code_verifier
                },
                headers={
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            )
            
            if response.status_code != 200:
                raise ValueError(f"Token exchange failed: {response.text}")
            
            return response.json()
    
    async def refresh_token(self, refresh_token: str) -> Dict[str, Any]:
        """Refresh an expired access token"""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.TOKEN_URL,
                data={
                    'grant_type': 'refresh_token',
                    'client_id': self.client_id,
                    'refresh_token': refresh_token
                }
            )
            
            if response.status_code != 200:
                raise ValueError(f"Token refresh failed: {response.text}")
            
            return response.json()


class EtsyClient:
    """Client for Etsy API v3"""
    
    BASE_URL = "https://api.etsy.com/v3/application"
    
    def __init__(self, api_key: str, access_token: str = None):
        self.api_key = api_key
        self.access_token = access_token
        self.shop_id = None
    
    async def _request(
        self,
        method: str,
        endpoint: str,
        params: Dict = None,
        json_data: Dict = None,
        requires_auth: bool = True
    ) -> Dict[str, Any]:
        """Make authenticated request to Etsy API"""
        url = f"{self.BASE_URL}{endpoint}"
        
        headers = {
            'x-api-key': self.api_key,
            'Accept': 'application/json'
        }
        
        if requires_auth:
            if not self.access_token:
                raise ValueError("Access token required for this request")
            headers['Authorization'] = f"Bearer {self.access_token}"
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method,
                url,
                headers=headers,
                params=params,
                json=json_data
            )
            
            if response.status_code == 429:
                retry_after = int(response.headers.get('retry-after', 60))
                raise Exception(f"Rate limited. Retry after {retry_after} seconds")
            
            if response.status_code >= 400:
                raise Exception(f"Etsy API error: {response.status_code} - {response.text}")
            
            return response.json()
    
    # ============= SHOP ENDPOINTS =============
    
    async def get_me(self) -> Dict:
        """Get current authenticated user info"""
        return await self._request('GET', '/users/me')
    
    async def get_shop(self, shop_id: int = None) -> Dict:
        """Get shop information"""
        sid = shop_id or self.shop_id
        if not sid:
            raise ValueError("Shop ID required")
        return await self._request('GET', f'/shops/{sid}')
    
    async def get_shop_by_owner(self, user_id: int) -> Dict:
        """Get shop owned by a user"""
        return await self._request('GET', f'/users/{user_id}/shops')
    
    # ============= LISTINGS ENDPOINTS =============
    
    async def get_listings(
        self,
        shop_id: int = None,
        state: str = "active",
        limit: int = 25,
        offset: int = 0
    ) -> Dict:
        """Get shop listings"""
        sid = shop_id or self.shop_id
        params = {
            'state': state,
            'limit': min(limit, 100),
            'offset': offset
        }
        return await self._request('GET', f'/shops/{sid}/listings', params=params)
    
    async def get_listing(self, listing_id: int) -> Dict:
        """Get specific listing details"""
        return await self._request('GET', f'/listings/{listing_id}')
    
    async def create_draft_listing(
        self,
        shop_id: int,
        title: str,
        description: str,
        price: float,
        quantity: int = 999,
        taxonomy_id: int = 1,  # Default category
        who_made: str = "i_did",
        when_made: str = "2020_2025",
        is_supply: bool = False,
        shipping_profile_id: int = None
    ) -> Dict:
        """Create a new draft listing"""
        data = {
            'title': title,
            'description': description,
            'price': price,
            'quantity': quantity,
            'taxonomy_id': taxonomy_id,
            'who_made': who_made,
            'when_made': when_made,
            'is_supply': is_supply
        }
        if shipping_profile_id:
            data['shipping_profile_id'] = shipping_profile_id
            
        return await self._request('POST', f'/shops/{shop_id}/listings', json_data=data)
    
    async def update_listing(
        self,
        shop_id: int,
        listing_id: int,
        **updates
    ) -> Dict:
        """Update a listing"""
        return await self._request(
            'PATCH',
            f'/shops/{shop_id}/listings/{listing_id}',
            json_data=updates
        )
    
    # ============= RECEIPTS/TRANSACTIONS =============
    
    async def get_receipts(
        self,
        shop_id: int = None,
        limit: int = 25,
        offset: int = 0
    ) -> Dict:
        """Get shop receipts (orders)"""
        sid = shop_id or self.shop_id
        params = {
            'limit': min(limit, 100),
            'offset': offset
        }
        return await self._request('GET', f'/shops/{sid}/receipts', params=params)
    
    async def get_receipt(self, shop_id: int, receipt_id: int) -> Dict:
        """Get specific receipt details"""
        return await self._request('GET', f'/shops/{shop_id}/receipts/{receipt_id}')
    
    # ============= HELPER METHODS =============
    
    async def get_dashboard_data(self, shop_id: int = None) -> Dict:
        """Get comprehensive dashboard data"""
        sid = shop_id or self.shop_id
        
        try:
            shop = await self.get_shop(sid)
            listings = await self.get_listings(sid, limit=10)
            receipts = await self.get_receipts(sid, limit=10)
            
            return {
                "shop": shop,
                "recent_listings": listings.get('results', []),
                "listing_count": listings.get('count', 0),
                "recent_orders": receipts.get('results', []),
                "order_count": receipts.get('count', 0)
            }
        except Exception as e:
            logger.error(f"Dashboard fetch error: {e}")
            raise


class EtsyTokenManager:
    """Manages Etsy OAuth tokens with persistence"""
    
    def __init__(self, db):
        self.db = db
    
    async def save_tokens(
        self,
        user_id: str,
        access_token: str,
        refresh_token: str,
        expires_in: int,
        shop_id: int = None
    ):
        """Save tokens to database"""
        doc = {
            "user_id": user_id,
            "access_token": access_token,
            "refresh_token": refresh_token,
            "expires_at": time.time() + expires_in,
            "shop_id": shop_id,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        
        await self.db.etsy_tokens.update_one(
            {"user_id": user_id},
            {"$set": doc},
            upsert=True
        )
    
    async def get_tokens(self, user_id: str = "default") -> Optional[Dict]:
        """Get stored tokens"""
        return await self.db.etsy_tokens.find_one(
            {"user_id": user_id},
            {"_id": 0}
        )
    
    async def get_valid_token(self, user_id: str = "default", oauth: EtsyOAuth = None) -> Optional[str]:
        """Get valid access token, refreshing if needed"""
        tokens = await self.get_tokens(user_id)
        if not tokens:
            return None
        
        # Check if token is expired (with 60s buffer)
        if time.time() >= (tokens['expires_at'] - 60):
            if oauth and tokens.get('refresh_token'):
                # Refresh the token
                try:
                    new_tokens = await oauth.refresh_token(tokens['refresh_token'])
                    await self.save_tokens(
                        user_id=user_id,
                        access_token=new_tokens['access_token'],
                        refresh_token=new_tokens.get('refresh_token', tokens['refresh_token']),
                        expires_in=new_tokens['expires_in'],
                        shop_id=tokens.get('shop_id')
                    )
                    return new_tokens['access_token']
                except Exception as e:
                    logger.error(f"Token refresh failed: {e}")
                    return None
            return None
        
        return tokens['access_token']
    
    async def clear_tokens(self, user_id: str = "default"):
        """Clear stored tokens (disconnect)"""
        await self.db.etsy_tokens.delete_one({"user_id": user_id})
