# Etsy Store Builder Pro - Product Requirements Document

## Original Problem Statement
Build a legacy project - an expert store builder for Etsy digital downloads. Create a platform that helps research profitable niches, develop product strategies, and provides a clear, step-by-step path to success for the user's wife to generate income.

## Target User
Primary user: User's wife - needs an easy-to-use platform to build an Etsy digital download business with AI assistance.

## Core Requirements
1. Research and develop strategies for Etsy digital download stores
2. Break processes into easy-to-achieve small steps
3. Analyze and simulate similar stores/products
4. AI Success Coach for guidance
5. Daily Task Manager for consistency
6. Resource Hub with helpful links

---

## What's Been Implemented

### Phase 1: Core Platform (Complete)
- [x] FastAPI backend with MongoDB
- [x] React frontend with Tailwind CSS
- [x] Niche Research Tool (AI-powered)
- [x] Product Ideas Generator
- [x] Listing Optimizer (SEO)
- [x] Social Media Content Generator
- [x] Store & Product Analyzer
- [x] Store Tracker for products

### Phase 2: Support Features (Complete)
- [x] AI Success Coach (chat widget)
- [x] Daily Task Manager
- [x] Resource Hub with external links
- [x] Quick Start Guide
- [x] SUCCESS_GUIDE.md documentation

### Phase 3: Scout AI System (Complete - March 21, 2026)
- [x] **Renamed AI Coach to "Scout"** - intelligent business partner
- [x] **15 Built-in AI Tools** integrated into Scout
- [x] **Persistent Memory System:**
  - Remembers all conversations across sessions
  - Learns patterns from user behavior
  - Builds context for personalized responses
  - Tracks tool usage and preferences
  
- [x] **Self-Evolving Tools:**
  - Scout can propose new tools based on patterns
  - Auto-create mode (tools created but disabled until approved)
  - Full autonomy mode (with confirmation for dangerous actions)
  
- [x] **Controlled Autonomy Settings:**
  - Toggle: Memory enabled/disabled
  - Toggle: Learning enabled/disabled
  - Toggle: Auto-create tools
  - Toggle: Require approval for auto-created tools
  - Toggle: Full autonomy (with "Are you sure?" confirmation)
  
- [x] **Apple-style UI:**
  - Settings panel with toggle switches
  - Pending tools approval interface
  - Memory & insights viewer
  - Clean, modern design

---

## Architecture

```
/app
├── backend/
│   ├── server.py          # FastAPI with 40+ endpoints
│   ├── tools.py           # 15 built-in AI tools
│   ├── scout_memory.py    # Persistent memory system
│   ├── scout_evolution.py # Self-evolving tools
│   ├── etsy_integration.py # Etsy API OAuth & client
│   ├── pdf_export.py      # PDF report generator
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Scout.js       # Main Scout AI
│       │   ├── Layout.js
│       │   └── DailyTasks.js  # Persistent task tracker
│       └── pages/
│           ├── Dashboard.js
│           ├── NicheResearch.js
│           ├── ProductIdeas.js
│           ├── ListingOptimizer.js
│           ├── StoreAnalyzer.js
│           ├── SocialMedia.js
│           ├── StoreTracker.js
│           ├── Resources.js
│           ├── QuickStartGuide.js
│           └── Settings.js    # Etsy + Export settings
├── README.md
├── SUCCESS_GUIDE.md
└── PLATFORM_REVIEW.md
```

---

## Pending/Backlog

### P1 (High Priority)
- [x] Daily Tasks Persistence - Save checklist progress across sessions ✅ COMPLETE

### P2 (Medium Priority)
- [x] PDF Export feature ✅ COMPLETE
- [x] Etsy API Integration (foundation) ✅ COMPLETE - needs API key
- [ ] Custom domain integration
- [ ] User authentication system

### P3 (Future)
- [ ] Etsy API integration (if user gets API key)
- [ ] Image generation for mockups
- [ ] Advanced analytics dashboard

---

## Known Issues
1. **Preview Gateway Sleep** - Emergent platform puts idle previews to sleep. Users need to "wake up" the app from app.emergent.sh
2. **Mobile App Bug** - NSURLErrorDomain -1002 on iOS Emergent app (platform issue, not app code)

---

## Tech Stack
- **Backend:** FastAPI, Python, Motor (async MongoDB)
- **Frontend:** React, Tailwind CSS, Axios
- **AI:** Gemini 3 Pro via emergentintegrations
- **Database:** MongoDB

---

## Deployment Status
✅ Ready for deployment - All health checks passed
