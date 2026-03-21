from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import re
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from tools import ToolExecutor, get_tools_prompt, AVAILABLE_TOOLS


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Gemini 3 Pro Configuration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')


# ============= MODELS =============

class NicheIdea(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    niche_name: str
    difficulty: str  # "Easy", "Medium", "Hard"
    profit_potential: str  # "$1k-5k/month", "$5k-20k/month", etc.
    competition_level: str  # "Low", "Medium", "High"
    trending_score: int  # 1-10
    popular_products: List[str]
    target_audience: str
    why_profitable: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductIdea(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    niche: str
    product_type: str  # "Planner", "Template", "Printable", etc.
    description: str
    suggested_price_low: float
    suggested_price_high: float
    bundle_ideas: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ListingOptimization(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    optimized_title: str
    tags: List[str]  # 13 tags
    description: str
    keywords: List[str]
    seo_score: int  # 1-100
    attributes_suggestions: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SocialMediaContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    platform: str  # "Pinterest", "TikTok", "Instagram", "Facebook"
    content_type: str  # "Pin Description", "Video Script", "Reel Ideas", etc.
    content: str
    hashtags: List[str]
    posting_tips: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SavedProduct(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    niche: str
    product_type: str
    pricing_strategy: str
    listing_optimization_id: Optional[str] = None
    social_content_ids: List[str] = Field(default_factory=list)
    notes: Optional[str] = None
    status: str = Field(default="planning")  # "planning", "creating", "listed", "scaling"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StoreAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    niche: str
    current_price: float
    competitor_analysis: Dict[str, Any]
    revenue_simulation: Dict[str, Any]
    success_probability: int  # 1-100
    optimization_recommendations: List[str]
    market_positioning: str
    estimated_monthly_revenue: Dict[str, float]  # low, mid, high estimates
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ============= REQUEST MODELS =============

class NicheRequest(BaseModel):
    focus_area: Optional[str] = None  # e.g., "easy and profitable"
    

class ProductIdeaRequest(BaseModel):
    niche: str
    product_type: Optional[str] = None


class ListingOptimizationRequest(BaseModel):
    product_name: str
    product_description: str
    niche: str


class SocialMediaRequest(BaseModel):
    product_name: str
    product_description: str
    platform: str  # "Pinterest", "TikTok", "Instagram", "Facebook", "All"


class SaveProductRequest(BaseModel):
    product_name: str
    niche: str
    product_type: str
    pricing_strategy: str
    notes: Optional[str] = None


class StoreAnalysisRequest(BaseModel):
    product_name: str
    niche: str
    current_price: float
    product_description: str
    similar_products: Optional[List[str]] = None  # Optional list of competitor product names


class AIChatRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None  # User context (current page, progress, etc.)
    session_id: Optional[str] = None


class DailyTasksRequest(BaseModel):
    day_number: int  # Which day in the 30-day journey (1-30)
    completed_tasks: Optional[List[str]] = Field(default_factory=list)


# ============= AI HELPER FUNCTIONS =============

async def generate_with_gemini(prompt: str, session_id: str = None) -> str:
    """Generate content using Gemini 3 Pro"""
    try:
        if session_id is None:
            session_id = str(uuid.uuid4())
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message="You are an expert Etsy digital download strategist with deep knowledge of 2025 trends, SEO, and scaling strategies."
        ).with_model("gemini", "gemini-3-pro-preview")
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return response
    except Exception as e:
        logging.error(f"Gemini API error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")


# ============= API ENDPOINTS =============

@api_router.get("/")
async def root():
    return {"message": "Etsy Store Builder Pro API - Your Legacy Platform"}


# NICHE RESEARCH ENDPOINTS
@api_router.post("/niches/generate", response_model=List[NicheIdea])
async def generate_niches(request: NicheRequest):
    """Generate profitable niche ideas based on 2025 Etsy trends"""
    
    prompt = f"""Generate 5 profitable Etsy digital download niches for 2025. Focus on: {request.focus_area or 'easy to start and highly profitable'}.

Based on real 2025 data showing top niches:
- Digital Planners ($66k/month potential)
- Printable Trackers ($3-5k/month)
- Canva Templates ($1.6k+/month)
- Coloring Pages/Educational ($1k+/month)
- Wall Art/Digital Stickers

For each niche, provide in JSON array format:
[
  {{
    "niche_name": "specific niche name",
    "difficulty": "Easy/Medium/Hard",
    "profit_potential": "$X-Y/month based on real data",
    "competition_level": "Low/Medium/High",
    "trending_score": 1-10,
    "popular_products": ["product 1", "product 2", "product 3"],
    "target_audience": "who buys these",
    "why_profitable": "key reasons with 2025 trends"
  }}
]

Return ONLY valid JSON array, no markdown or explanations."""

    response = await generate_with_gemini(prompt)
    
    # Parse response and create niche objects
    import json
    try:
        # Clean response if it has markdown code blocks
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
        clean_response = clean_response.strip()
        
        niches_data = json.loads(clean_response)
        niches = []
        for niche_data in niches_data:
            niche = NicheIdea(**niche_data)
            # Save to database
            doc = niche.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.niches.insert_one(doc)
            niches.append(niche)
        
        return niches
    except json.JSONDecodeError as e:
        logging.error(f"JSON parse error: {str(e)}, Response: {response}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")


@api_router.get("/niches", response_model=List[NicheIdea])
async def get_niches():
    """Get all saved niches"""
    niches = await db.niches.find({}, {"_id": 0}).to_list(100)
    for niche in niches:
        if isinstance(niche['created_at'], str):
            niche['created_at'] = datetime.fromisoformat(niche['created_at'])
    return niches


# PRODUCT IDEAS ENDPOINTS
@api_router.post("/products/generate", response_model=List[ProductIdea])
async def generate_product_ideas(request: ProductIdeaRequest):
    """Generate specific product ideas for a niche"""
    
    prompt = f"""Generate 5 specific digital product ideas for Etsy in the niche: {request.niche}
{f'Product type focus: {request.product_type}' if request.product_type else ''}

For each product, provide in JSON array format:
[
  {{
    "product_name": "specific product name (50-60 chars)",
    "niche": "{request.niche}",
    "product_type": "Planner/Template/Printable/Coloring/Educational/etc",
    "description": "detailed description highlighting unique features",
    "suggested_price_low": 3.99,
    "suggested_price_high": 9.99,
    "bundle_ideas": ["bundle idea 1", "bundle idea 2", "bundle idea 3"]
  }}
]

Include mix of low-ticket ($1-5) and bundle-worthy items. Return ONLY valid JSON array."""

    response = await generate_with_gemini(prompt)
    
    import json
    try:
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
        clean_response = clean_response.strip()
        
        products_data = json.loads(clean_response)
        products = []
        for product_data in products_data:
            product = ProductIdea(**product_data)
            doc = product.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.product_ideas.insert_one(doc)
            products.append(product)
        
        return products
    except json.JSONDecodeError as e:
        logging.error(f"JSON parse error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")


# LISTING OPTIMIZATION ENDPOINTS
@api_router.post("/listings/optimize", response_model=ListingOptimization)
async def optimize_listing(request: ListingOptimizationRequest):
    """Generate SEO-optimized listing with title, tags, and description"""
    
    prompt = f"""Create an SEO-optimized Etsy listing for:
Product: {request.product_name}
Description: {request.product_description}
Niche: {request.niche}

Follow 2025 Etsy SEO best practices:
- Title: 50-60 characters, most important keywords first
- Tags: All 13 tags, mix of broad and long-tail keywords
- Description: First 160 chars optimized for Google, detailed features
- Keywords: High-volume search terms from eRank-style analysis
- Attributes: Specific categories and properties
- SEO Score: Rate 1-100 based on optimization quality

Return in JSON format:
{{
  "product_name": "{request.product_name}",
  "optimized_title": "SEO title here",
  "tags": ["tag1", "tag2", ... 13 total],
  "description": "full optimized description",
  "keywords": ["keyword1", "keyword2", etc],
  "seo_score": 85,
  "attributes_suggestions": ["Color: Multiple", "Format: PDF", etc]
}}

Return ONLY valid JSON."""

    response = await generate_with_gemini(prompt)
    
    import json
    try:
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
        clean_response = clean_response.strip()
        
        listing_data = json.loads(clean_response)
        listing = ListingOptimization(**listing_data)
        doc = listing.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.listing_optimizations.insert_one(doc)
        
        return listing
    except json.JSONDecodeError as e:
        logging.error(f"JSON parse error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")


@api_router.get("/listings", response_model=List[ListingOptimization])
async def get_listings():
    """Get all optimized listings"""
    listings = await db.listing_optimizations.find({}, {"_id": 0}).to_list(100)
    for listing in listings:
        if isinstance(listing['created_at'], str):
            listing['created_at'] = datetime.fromisoformat(listing['created_at'])
    return listings


# SOCIAL MEDIA CONTENT ENDPOINTS
@api_router.post("/social/generate", response_model=List[SocialMediaContent])
async def generate_social_content(request: SocialMediaRequest):
    """Generate free social media content for visibility"""
    
    platforms = ["Pinterest", "TikTok", "Instagram", "Facebook"] if request.platform == "All" else [request.platform]
    
    all_content = []
    
    for platform in platforms:
        if platform == "Pinterest":
            content_type = "Pin Description & Strategy"
            specific_prompt = """Pinterest is THE best platform for digital products. Create:
- Compelling pin description (500 chars max)
- 10 relevant hashtags
- Posting tips for maximum reach
Focus: Keywords, product benefits, clear CTA"""
        
        elif platform == "TikTok":
            content_type = "Video Script & Ideas"
            specific_prompt = """TikTok works great for behind-the-scenes and demos. Create:
- 30-second video script showing product use
- Hook in first 3 seconds
- 15 trending hashtags
- Posting tips (best times, trends)"""
        
        elif platform == "Instagram":
            content_type = "Reel Script & Post Ideas"
            specific_prompt = """Instagram Reels drive traffic to Etsy. Create:
- Reel script (15-30 seconds)
- Carousel post ideas
- 20 hashtags
- Story ideas
- Link in bio strategy"""
        
        else:  # Facebook
            content_type = "Group Post & Ad Ideas"
            specific_prompt = """Facebook groups are goldmines for digital products. Create:
- Engaging group post (no spammy)
- Free content ideas to build trust
- Low-cost ad suggestions
- Community engagement tips"""
        
        prompt = f"""Generate {platform} content for this Etsy product:
Product: {request.product_name}
Description: {request.product_description}

{specific_prompt}

Return in JSON format:
{{
  "product_name": "{request.product_name}",
  "platform": "{platform}",
  "content_type": "{content_type}",
  "content": "main content here (description/script/post)",
  "hashtags": ["hashtag1", "hashtag2", etc],
  "posting_tips": ["tip 1", "tip 2", "tip 3"]
}}

Return ONLY valid JSON."""

        response = await generate_with_gemini(prompt, session_id=f"social_{platform.lower()}")
        
        import json
        try:
            clean_response = response.strip()
            if clean_response.startswith("```"):
                clean_response = clean_response.split("```")[1]
                if clean_response.startswith("json"):
                    clean_response = clean_response[4:]
            clean_response = clean_response.strip()
            
            content_data = json.loads(clean_response)
            content = SocialMediaContent(**content_data)
            doc = content.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.social_content.insert_one(doc)
            all_content.append(content)
            
        except json.JSONDecodeError as e:
            logging.error(f"JSON parse error for {platform}: {str(e)}")
            continue
    
    if not all_content:
        raise HTTPException(status_code=500, detail="Failed to generate social content")
    
    return all_content


@api_router.get("/social", response_model=List[SocialMediaContent])
async def get_social_content():
    """Get all social media content"""
    content = await db.social_content.find({}, {"_id": 0}).to_list(100)
    for item in content:
        if isinstance(item['created_at'], str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return content


# SAVED PRODUCTS / STORE DASHBOARD
@api_router.post("/store/products", response_model=SavedProduct)
async def save_product(request: SaveProductRequest):
    """Save a product to your store dashboard"""
    product = SavedProduct(**request.model_dump())
    doc = product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.saved_products.insert_one(doc)
    return product


@api_router.get("/store/products", response_model=List[SavedProduct])
async def get_saved_products():
    """Get all saved products"""
    products = await db.saved_products.find({}, {"_id": 0}).to_list(100)
    for product in products:
        if isinstance(product['created_at'], str):
            product['created_at'] = datetime.fromisoformat(product['created_at'])
        if isinstance(product['updated_at'], str):
            product['updated_at'] = datetime.fromisoformat(product['updated_at'])
    return products


@api_router.put("/store/products/{product_id}")
async def update_product_status(product_id: str, status: str):
    """Update product status"""
    result = await db.saved_products.update_one(
        {"id": product_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Status updated"}


@api_router.delete("/store/products/{product_id}")
async def delete_product(product_id: str):
    """Delete a saved product"""
    result = await db.saved_products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}


# STRATEGY & INSIGHTS
@api_router.get("/strategy/scaling")
async def get_scaling_strategy():
    """Get 30-day quick scaling roadmap"""
    
    prompt = """Create a detailed 30-day Etsy digital download scaling plan based on 2025 best practices.

Include:
Week 1: Initial setup, first 10 products, niche validation
Week 2: SEO optimization, bundle creation, pricing strategy
Week 3: Social media launch (Pinterest, TikTok), first sales tactics
Week 4: Scaling ads, product variations, revenue optimization

For each week provide:
- Specific daily actions
- Goals to achieve
- Success metrics
- Common pitfalls to avoid

Return as structured text (markdown format)."""

    response = await generate_with_gemini(prompt, session_id="scaling_strategy")
    return {"strategy": response}


@api_router.get("/strategy/best-practices")
async def get_best_practices():
    """Get comprehensive best practices guide"""
    
    return {
        "best_practices": {
            "seo": {
                "title": "Use 50-60 characters, keywords first",
                "tags": "All 13 tags, mix broad + long-tail",
                "description": "First 160 chars for Google SEO",
                "keywords": "Research with eRank, EverBee",
                "attributes": "Fill all applicable fields"
            },
            "pricing": {
                "low_ticket": "$1-5 for reviews and organic reach",
                "high_ticket": "$50-60 bundles for higher AOV",
                "strategy": "Start low, bundle high"
            },
            "product_creation": {
                "tools": ["Canva (templates)", "ChatGPT (ideas)", "Photoshop"],
                "frequency": "Upload 10-20 products initially, then weekly",
                "quality": "High-res mockups, unique designs",
                "testing": "PDF Escape for one-off tests"
            },
            "social_media": {
                "pinterest": "Best for digital products - create Pins showing mockups",
                "tiktok": "Demo videos, behind-the-scenes",
                "instagram": "Reels, stories, link in bio",
                "facebook": "Groups, free value, community building"
            },
            "scaling": {
                "phase_1": "0-10 products: Niche validation",
                "phase_2": "10-30 products: SEO + organic",
                "phase_3": "30+ products: Ads + bundles",
                "target": "$1k first month, $5k by month 3"
            }
        }
    }


# STORE & PRODUCT ANALYSIS ENDPOINTS
@api_router.post("/analysis/store", response_model=StoreAnalysis)
async def analyze_store_product(request: StoreAnalysisRequest):
    """Analyze similar stores/products and simulate potential performance"""
    
    similar_products_text = ""
    if request.similar_products and len(request.similar_products) > 0:
        similar_products_text = f"\nCompetitor products to analyze: {', '.join(request.similar_products)}"
    
    prompt = f"""Analyze this Etsy digital product and provide comprehensive market insights:

Product: {request.product_name}
Niche: {request.niche}
Current Price: ${request.current_price}
Description: {request.product_description}
{similar_products_text}

Provide a detailed analysis in JSON format:
{{
  "product_name": "{request.product_name}",
  "niche": "{request.niche}",
  "current_price": {request.current_price},
  "competitor_analysis": {{
    "average_competitor_price": 8.99,
    "price_positioning": "Below/At/Above market average",
    "common_tags": ["tag1", "tag2", "tag3"],
    "successful_patterns": ["pattern 1", "pattern 2"],
    "market_gaps": "What competitors are missing",
    "top_performers": ["What makes top sellers successful"]
  }},
  "revenue_simulation": {{
    "conservative_scenario": {{
      "monthly_sales": 50,
      "monthly_revenue": 450,
      "assumptions": "10 sales/week with SEO optimization"
    }},
    "realistic_scenario": {{
      "monthly_sales": 150,
      "monthly_revenue": 1350,
      "assumptions": "With good SEO + some social media"
    }},
    "optimistic_scenario": {{
      "monthly_sales": 400,
      "monthly_revenue": 3600,
      "assumptions": "Excellent SEO + active social + Etsy ads"
    }}
  }},
  "success_probability": 75,
  "optimization_recommendations": [
    "Specific action 1 to improve performance",
    "Specific action 2 based on competitor analysis",
    "Specific action 3 for pricing strategy",
    "Specific action 4 for SEO",
    "Specific action 5 for marketing"
  ],
  "market_positioning": "Clear positioning strategy vs competitors",
  "estimated_monthly_revenue": {{
    "low": 450.0,
    "mid": 1350.0,
    "high": 3600.0
  }}
}}

Base analysis on 2025 Etsy market data and digital download trends. Return ONLY valid JSON."""

    response = await generate_with_gemini(prompt, session_id=f"analysis_{request.product_name}")
    
    import json
    try:
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
        clean_response = clean_response.strip()
        
        analysis_data = json.loads(clean_response)
        analysis = StoreAnalysis(**analysis_data)
        
        # Save to database
        doc = analysis.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.store_analyses.insert_one(doc)
        
        return analysis
    except json.JSONDecodeError as e:
        logging.error(f"JSON parse error: {str(e)}, Response: {response}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")


@api_router.get("/analysis/store", response_model=List[StoreAnalysis])
async def get_store_analyses():
    """Get all store analyses"""
    analyses = await db.store_analyses.find({}, {"_id": 0}).to_list(100)
    for analysis in analyses:
        if isinstance(analysis['created_at'], str):
            analysis['created_at'] = datetime.fromisoformat(analysis['created_at'])
    return analyses


@api_router.get("/analysis/compare/{niche}")
async def compare_niche_products(niche: str):
    """Get comparison data for products in a specific niche"""
    
    prompt = f"""Provide market comparison data for the {niche} niche on Etsy digital downloads in 2025:

Return JSON with:
{{
  "niche": "{niche}",
  "market_overview": {{
    "total_sellers": "estimated number",
    "average_price": 7.99,
    "price_range": "$3-$25",
    "top_selling_price_point": "$6.99-$8.99",
    "market_saturation": "Low/Medium/High",
    "growth_trend": "Growing/Stable/Declining"
  }},
  "top_performers": [
    {{
      "product_type": "type of product",
      "estimated_monthly_sales": 500,
      "price_point": 8.99,
      "key_features": ["feature 1", "feature 2"]
    }}
  ],
  "pricing_strategy": {{
    "entry_price": 3.99,
    "sweet_spot": 7.99,
    "premium_price": 19.99,
    "bundle_price": 49.99
  }},
  "success_factors": ["factor 1", "factor 2", "factor 3"],
  "common_mistakes": ["mistake 1", "mistake 2"],
  "opportunities": ["opportunity 1", "opportunity 2"]
}}

Return ONLY valid JSON."""

    response = await generate_with_gemini(prompt, session_id=f"compare_{niche}")
    
    import json
    try:
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
        clean_response = clean_response.strip()
        
        comparison_data = json.loads(clean_response)
        return comparison_data
    except json.JSONDecodeError as e:
        logging.error(f"JSON parse error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")


# AI SUCCESS COACH ENDPOINTS WITH TOOLS
@api_router.post("/coach/chat")
async def ai_coach_chat(request: AIChatRequest):
    """AI Success Coach with tool capabilities - Can DO things, not just talk"""
    
    # Initialize tool executor
    tool_executor = ToolExecutor(db)
    
    # Build context-aware prompt with tools
    context_info = ""
    if request.context:
        context_info = f"\n\nUser Context: {request.context}"
    
    session_id = request.session_id or str(uuid.uuid4())
    
    tools_prompt = get_tools_prompt()
    
    prompt = f"""You are an expert Etsy Success Coach helping someone build a profitable digital download store.

{tools_prompt}

Your personality:
- Warm, encouraging, and knowledgeable
- Give specific, actionable advice
- Keep responses concise but helpful
- When a task can be automated, use a tool
- Celebrate small wins

User Message: {request.message}
{context_info}

If using a tool, respond ONLY with the JSON tool call.
Otherwise, provide a helpful, encouraging response."""

    response = await generate_with_gemini(prompt, session_id=f"coach_{session_id}")
    
    # Check if response contains a tool call
    tool_result = None
    final_response = response
    
    # Try to parse tool call from response
    try:
        # Look for JSON in response - handle nested objects
        clean_response = response.strip()
        if clean_response.startswith("```"):
            clean_response = clean_response.split("```")[1]
            if clean_response.startswith("json"):
                clean_response = clean_response[4:]
            clean_response = clean_response.strip()
        
        # Try to parse the whole response as JSON first
        tool_call = None
        if clean_response.startswith("{") and "tool" in clean_response:
            tool_call = json.loads(clean_response)
        
        if tool_call and "tool" in tool_call:
            if "tool" in tool_call:
                # Execute the tool
                tool_name = tool_call["tool"]
                tool_params = tool_call.get("params", {})
                
                tool_result = await tool_executor.execute(tool_name, tool_params)
                
                # Generate follow-up response with tool results
                followup_prompt = f"""You just executed a tool for the user. Here are the results:

Tool: {tool_name}
Results: {json.dumps(tool_result, indent=2)}

Original user message: {request.message}

Now provide a friendly, helpful summary of what you did and the results. Keep it concise and actionable."""

                final_response = await generate_with_gemini(followup_prompt, session_id=f"coach_{session_id}_followup")
    except (json.JSONDecodeError, AttributeError, KeyError) as e:
        # Not a tool call, use original response
        logger.info(f"No tool call detected: {str(e)}")
        pass
    
    return {
        "message": final_response,
        "session_id": session_id,
        "tool_used": tool_result.get("result") if tool_result and tool_result.get("success") else None,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@api_router.get("/coach/tools")
async def get_available_tools():
    """Get list of available tools for the AI Coach"""
    return {
        "tools": AVAILABLE_TOOLS,
        "categories": ["research", "database", "planning", "content", "export"]
    }


@api_router.post("/coach/tool")
async def execute_tool_directly(tool_name: str, params: Dict[str, Any] = {}):
    """Execute a tool directly (for power users)"""
    tool_executor = ToolExecutor(db)
    result = await tool_executor.execute(tool_name, params)
    return result


# DAILY TASKS ENDPOINTS
@api_router.post("/tasks/daily")
async def get_daily_tasks(request: DailyTasksRequest):
    """Generate daily tasks based on 30-day journey"""
    
    day = request.day_number
    
    # Define tasks for different phases
    if day <= 7:
        phase = "Week 1: Foundation"
        tasks = [
            {
                "id": f"day{day}_1",
                "title": "Use Niche Research Tool",
                "description": "Generate and evaluate 3-5 niche ideas",
                "priority": "high",
                "estimated_time": "30 min",
                "tool": "/niches"
            },
            {
                "id": f"day{day}_2",
                "title": "Research Competitors on Etsy",
                "description": "Find 3 successful products in your chosen niche",
                "priority": "high",
                "estimated_time": "45 min",
                "tool": None
            },
            {
                "id": f"day{day}_3",
                "title": "Read SUCCESS_GUIDE.md",
                "description": "Review Week 1 section thoroughly",
                "priority": "medium",
                "estimated_time": "20 min",
                "tool": "/resources"
            }
        ]
    elif day <= 14:
        phase = "Week 2: Creation"
        tasks = [
            {
                "id": f"day{day}_1",
                "title": "Create 1 Product in Canva",
                "description": "Use a template and customize it heavily",
                "priority": "high",
                "estimated_time": "2-3 hours",
                "tool": None
            },
            {
                "id": f"day{day}_2",
                "title": "Generate Product Ideas",
                "description": "Use platform to get 5 new product concepts",
                "priority": "medium",
                "estimated_time": "15 min",
                "tool": "/products"
            },
            {
                "id": f"day{day}_3",
                "title": "Learn Canva Techniques",
                "description": "Watch 1 tutorial video to improve skills",
                "priority": "low",
                "estimated_time": "20 min",
                "tool": "/resources"
            }
        ]
    elif day <= 21:
        phase = "Week 3: Launch"
        tasks = [
            {
                "id": f"day{day}_1",
                "title": "Optimize 1 Listing",
                "description": "Use Listing Optimizer for perfect SEO",
                "priority": "high",
                "estimated_time": "30 min",
                "tool": "/optimize"
            },
            {
                "id": f"day{day}_2",
                "title": "List Product on Etsy",
                "description": "Create listing with optimized title, tags, description",
                "priority": "high",
                "estimated_time": "45 min",
                "tool": None
            },
            {
                "id": f"day{day}_3",
                "title": "Create Pinterest Content",
                "description": "Generate pin descriptions and post 3 pins",
                "priority": "high",
                "estimated_time": "30 min",
                "tool": "/social"
            }
        ]
    else:  # Week 4+
        phase = "Week 4+: Scale"
        tasks = [
            {
                "id": f"day{day}_1",
                "title": "Create 1 New Product",
                "description": "Keep building your inventory",
                "priority": "high",
                "estimated_time": "2 hours",
                "tool": "/products"
            },
            {
                "id": f"day{day}_2",
                "title": "Post 5 Pinterest Pins",
                "description": "Consistent daily marketing",
                "priority": "high",
                "estimated_time": "20 min",
                "tool": "/social"
            },
            {
                "id": f"day{day}_3",
                "title": "Check Etsy Stats",
                "description": "Review views, favorites, and adjust strategy",
                "priority": "medium",
                "estimated_time": "15 min",
                "tool": "/store"
            }
        ]
    
    return {
        "day": day,
        "phase": phase,
        "tasks": tasks,
        "motivation": get_daily_motivation(day),
        "completed": request.completed_tasks
    }


def get_daily_motivation(day: int) -> str:
    """Get motivational message based on day"""
    motivations = {
        1: "🎯 Day 1! You're starting your journey to financial freedom. Every expert was once a beginner.",
        7: "🎉 Week 1 Complete! You've learned more than 90% of people who never start. Keep going!",
        14: "💪 Halfway through Week 2! Your first products are taking shape. This is real progress!",
        21: "🚀 Week 3 Done! You're launching products. The hard part is behind you!",
        30: "🏆 30 Days! You've built a foundation. Most first sales happen in weeks 5-8. Stay consistent!"
    }
    
    if day in motivations:
        return motivations[day]
    elif day <= 7:
        return "💡 Focus on learning today. Research thoroughly - it pays off later!"
    elif day <= 14:
        return "🎨 Creation mode! Don't aim for perfect, aim for done. You'll improve with each product."
    elif day <= 21:
        return "📈 Launch week! Every listing is a seed planted. They grow over time!"
    else:
        return "⚡ Consistency wins! Small daily actions compound into big results."


@api_router.get("/tasks/streak")
async def get_task_streak():
    """Get user's task completion streak (would need user authentication for real tracking)"""
    # Placeholder - in production, track per user
    return {
        "current_streak": 0,
        "longest_streak": 0,
        "total_tasks_completed": 0
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
