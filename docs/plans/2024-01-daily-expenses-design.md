# Daily Expenses Tracker - Design Document

## Executive Summary

A comprehensive daily expenses tracking web application with intelligent receipt scanning, OCR data extraction, product matching, and price history analysis. Built as a responsive PWA accessible across all devices without app store distribution.

**Tech Stack:** Next.js 15 + TypeScript + Supabase + Tailwind + shadcn/ui

---

## MVP Scope (0-500 users)

### Core Features (Build First)

| Feature | Description | MVP Approach |
|---------|-------------|--------------|
| Receipt Scan | Capture + OCR | Groq API (Free tier) |
| Receipt Review | Edit extracted data | Manual review UI |
| Categories | Basic organization | Default categories |
| Dashboard | Totals, recent receipts | Simple totals |
| Product List | View all items | Basic list |
| R2 Storage | Store receipt images | ~$5/mo |

### Defer (Post-MVP)

| Feature | Phase | Reason |
|---------|-------|--------|
| PaddleOCR MCP | Phase 3 (500+ users) | Reduce API costs |
| Product matching | Phase 2 (100+ users) | Manual matching OK |
| Price tracking | Phase 3 (500+ users) | Add after PMF |
| LLM smart features | Phase 4 (2K+ users) | Expensive |
| Charts/visualization | Phase 2 (100+ users) | Add after MVP |
| Push notifications | Phase 3 (500+ users) | Add after PMF |
| Export (PDF/CSV) | Phase 5 (5K+ users) | Add after PMF |

### MVP Infrastructure (0-500 users)

| Resource | Free Limit | Notes |
|----------|------------|-------|
| Groq OCR | 10K req/day | ~100 users @ 3 scans/day |
| Supabase DB | 500MB | ~50,000 receipts |
| Supabase Auth | 500 users | 1 per user |
| Vercel Bandwidth | 100GB/mo | Light use only |
| R2 Storage | ~$5/mo | First 10GB free |

---

## Subscription Plans

### Free Tier (0-500 users)

**Target:** Personal use, try before buy

| Feature | Limit |
|---------|-------|
| Monthly Scans | 100 |
| Products | 500 |
| Categories | 10 |
| Receipt History | 6 months |
| Export | None |
| Support | Community |

**Cost:** $0/month

---

### Pro Tier (500-5,000 users)

**Target:** Power users, small families

| Feature | Limit |
|---------|-------|
| Monthly Scans | 1,000 |
| Products | Unlimited |
| Categories | Unlimited |
| Receipt History | Unlimited |
| Export | CSV only |
| Support | Email |

**Cost:** $4.99/month

**Includes:**
- All Free features
- 10× more scans
- Unlimited products
- CSV export

---

### Premium Tier (5,000-20,000 users)

**Target:** Families, small businesses

| Feature | Limit |
|---------|-------|
| Monthly Scans | 5,000 |
| Products | Unlimited |
| Categories | Unlimited |
| Receipt History | Unlimited |
| Export | CSV + PDF |
| Support | Priority Email |

**Cost:** $14.99/month

**Includes:**
- All Pro features
- 50× more scans than Free
- PDF export
- Priority support

---

### Business Tier (20,000+ users)

**Target:** Teams, businesses

| Feature | Limit |
|---------|-------|
| Monthly Scans | Unlimited |
| Products | Unlimited |
| Categories | Unlimited |
| Receipt History | Unlimited |
| Export | CSV + PDF + API |
| Support | Dedicated |

**Cost:** $49.99/month

**Includes:**
- All Premium features
- Unlimited scans
- API access
- Dedicated support
- Custom integrations

---

### Revenue Model

| Tier | Price | Users | Revenue/Month |
|------|-------|-------|---------------|
| Free | $0 | 15,000 | $0 |
| Pro | $4.99 | 3,000 | ~$15,000 |
| Premium | $14.99 | 1,500 | ~$22,500 |
| Business | $49.99 | 500 | ~$25,000 |
| **Total** | | **20,000** | **~$62,500/mo** |

---

### Cost by Growth Stage

| Stage | DAU | Scans/Day | Infrastructure | Monthly Cost |
|-------|-----|-----------|----------------|---------------|
| MVP | 0-100 | ~300 | Vercel Free + Supabase Free + Groq Free | **~$5** |
| PMF | 500 | ~1,500 | Vercel Pro + Supabase Free + Groq Free | **~$25** |
| Growth | 1,000 | ~3,000 | Vercel Pro + Supabase Pro + Groq Free | **~$50** |
| Scale | 10,000 | ~30,000 | Vercel Pro + Supabase Pro + Groq + MCP (×2) | **~$85** |
| Enterprise | 20,000 | ~60,000 | Vercel Pro + Supabase Pro + MCP (×3) + Redis | **~$100** |

#### Stage Details

**Stage 1: MVP (0-100 DAU) - ~$5/mo**
- Vercel Free
- Supabase Free
- Groq API (10K/day free)
- R2 Storage ($5)

**Stage 2: PMF (500 DAU) - ~$25/mo**
- Vercel Pro ($20)
- Supabase Free still OK
- Groq API (10K/day free, 1,500/day used)
- R2 Storage ($5)

**Stage 3: Growth (1,000 DAU) - ~$50/mo**
- Vercel Pro ($20)
- Supabase Pro ($25)
- Groq API (10K/day free, 3,000/day used)
- R2 Storage ($5)

**Stage 4: Scale (10,000 DAU) - ~$85/mo**
- Vercel Pro ($20)
- Supabase Pro ($25)
- Groq API + PaddleOCR MCP (×2 Railway) ($30)
- R2 Storage ($10)

**Stage 5: Enterprise (20,000 DAU) - ~$100/mo**
- Vercel Pro ($20)
- Supabase Pro ($25)
- PaddleOCR MCP (×3 Railway) ($30)
- Upstash Redis ($10)
- R2 Storage ($10)
- Domain + SSL ($5)

---

### Break-even Analysis

| Stage | DAU | Infrastructure | Est. Paid Users | Revenue | Profit |
|-------|-----|----------------|-----------------|---------|--------|
| MVP | 100 | $5 | 0 | $0 | -$5 |
| PMF | 500 | $25 | 50 (10%) | ~$250 | +$225 |
| Growth | 1,000 | $50 | 150 (15%) | ~$750 | +$700 |
| Scale | 10,000 | $85 | 1,000 (10%) | ~$5,000 | +$4,915 |
| Enterprise | 20,000 | $100 | 3,000 (15%) | ~$15,000 | +$14,900 |

**Break-even:** ~50 paid users (Stage 2)

---

## Scaling Roadmap

| Phase | Users | Cost/Month | Infrastructure |
|-------|-------|------------|-----------------|
| MVP | 0-500 | ~$5 | Vercel Free + Supabase Free + Groq API |
| Growth | 500-5,000 | ~$85 | Vercel Pro + Supabase Pro + MCP |
| Scale | 5,000-20,000 | ~$95 | Multi-instance MCP + Redis cache |

**See:** [Scaling Architecture](#scaling-architecture) for details.

---

## Table of Contents

1. [Tech Stack Overview](#tech-stack-overview)
2. [Architecture](#architecture)
3. [Database Schema](#database-schema)
4. [API Design](#api-design)
5. [UI/UX Specifications](#uiux-specifications)
   - [Mobile PWA Specifications](#mobile-pwa-specifications)
6. [OCR Pipeline](#ocr-pipeline)
7. [Feature Specifications](#feature-specifications)
8. [Security & Compliance](#security--compliance)
9. [Performance Requirements](#performance-requirements)
10. [Deployment](#deployment)

---

## Tech Stack Overview

### Frontend

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| Framework | Next.js | 15.x | Full-stack React framework |
| Language | TypeScript | 5.x | Type safety |
| Styling | Tailwind CSS | 4.x | Utility-first CSS |
| Components | shadcn/ui | Latest | Copy-paste component library |
| Icons | Lucide React | 0.469+ | Consistent iconography |
| Forms | React Hook Form + Zod | 7.x / 3.x | Form handling & validation |
| Charts | Recharts | 2.x | Data visualization |
| Animations | Framer Motion | 11.x | Smooth transitions |
| State | Zustand + TanStack Query | 5.x | Client/server state |
| PWA | next-pwa | Deprecated | Use service workers |

### Backend

| Category | Technology | Purpose |
|----------|------------|---------|
| Database | Supabase (PostgreSQL) | Relational database, metadata, OCR results |
| Auth | Supabase Auth | OAuth providers |
| Object Storage | Cloudflare R2 | Receipt image storage (zero egress costs) |
| Edge Functions | Supabase Functions | Serverless API endpoints |

### OCR Engine

| Provider | Role | Use Case | Cost |
|----------|------|----------|------|
| **PaddleOCR MCP** | **Primary** | Standard receipts, high volume | $50-100/mo (self-hosted) |
| Groq Llama 4 Scout | Fallback | Complex/low-quality receipts | $0.11-0.34/1M tokens (10K req/day free) |
| Groq Llama 4 Maverick | Smart Features | Duplicate detection, anomalies | $0.20-0.60/1M tokens (5K req/day free) |

#### OCR Pipeline

```
User Upload Image
        │
        ▼
┌──────────────────┐
│ PaddleOCR MCP    │──── Success ──► Structured JSON
│ (Primary OCR)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Low Confidence  │ No ──► Success
│ (<85%)          │──── Yes ──►
└────────┬─────────┘              │
         │                        ▼
         │               ┌──────────────────┐
         │               │ Groq Llama 4     │
         │               │ Scout/Maverick   │
         │               │ (Fallback OCR)   │
         │               └────────┬─────────┘
         │                        │
         └────────────────────────┘
```

#### MCP Integration

| Aspect | Implementation |
|--------|---------------|
| Protocol | Model Context Protocol (MCP) |
| Endpoint | PaddleOCR MCP Server (FastAPI) |
| Cache | Redis (24h TTL for predictions) |
| Rate Limit | 10 req/min (free tier) |

**See:** [PaddleOCR MCP Server Design](./paddleocr-mcp-server.md)

### Storage

| Bucket/Location | Purpose | Access | Expiration |
|-----------------|---------|--------|------------|
| `receipts` (R2) | User receipt images | Private (signed URLs) | 90 days |
| `thumbnails` (R2) | Preview images | Private (signed URLs) | 30 days |

### Access Control

- All images stored in Cloudflare R2 are private
- Users access images via temporary signed URLs (valid for 15 minutes)
- No public bucket access; all access authenticated and authorized

### Deployment

| Service | Purpose | MVP Cost | 20K DAU Cost |
|---------|---------|----------|--------------|
| Vercel | Frontend | Free | $20/mo (Pro) |
| Supabase Cloud | Database & Auth | Free | $25/mo (Pro) |
| PaddleOCR MCP | OCR Processing | Defer | $30/mo (Railway ×3) |
| Cloudflare R2 | Image Storage | ~$5/mo | ~$10/mo |
| Redis Cache | OCR Cache | Skip | $10/mo (Upstash) |

---

## Scaling Architecture

### MVP (0-500 users)

| Component | Platform | Cost |
|-----------|----------|------|
| Main App | Vercel (Free) | $0 |
| Database | Supabase (Free) | $0 |
| OCR | Groq API (Free) | $0 |
| Storage | R2 | ~$5 |
| **Total** | | **~$5/mo** |

### Growth (500-5,000 users)

| Component | Platform | Cost |
|-----------|----------|------|
| Main App | Vercel Pro | $20 |
| Database | Supabase Pro | $25 |
| OCR | Groq API + PaddleOCR MCP | $30 |
| Storage | R2 | ~$10 |
| **Total** | | **~$85/mo** |

### Scale (20,000 DAU)

**Demand:** 20K × 3 scans = 60,000 requests/day

```
                           ┌─────────────────┐
                           │     Vercel     │
                           │  (Main App)    │
                           └────────┬────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
             ┌──────────┐   ┌──────────┐   ┌──────────┐
             │ MCP-1    │   │ MCP-2    │   │ MCP-3    │
             │ Railway  │   │ Railway  │   │ Railway  │
             │ CPU      │   │ CPU      │   │ CPU      │
             └────┬─────┘   └────┬─────┘   └────┬─────┘
                  └───────────────┼───────────────┘
                                  ▼
                         ┌─────────────────┐
                         │     Redis       │
                         │   (Upstash)    │
                         └─────────────────┘
```

| Component | Platform | Cost |
|-----------|----------|------|
| Main App | Vercel Pro | $20 |
| Database | Supabase Pro | $25 |
| MCP Servers (×3) | Railway | $30 |
| Redis Cache | Upstash | $10 |
| Storage | R2 | ~$10 |
| **Total** | | **~$95/mo** |

### Edge Cases & Solutions

| Edge Case | Solution |
|-----------|----------|
| **Spike traffic** (viral post) | Auto-scale MCP instances |
| **MCP server down** | Fallback to Groq API |
| **Redis down** | In-memory cache (LRU) |
| **Database connection exhausted** | PgBouncer connection pooler |
| **OCR timeout** | Queue with retry (Upstash QStash) |
| **Rate limit exceeded** | Queue requests, process in background |
| **GPU unavailable** | CPU fallback with Tesseract.js |
| **Bad image quality** | Return low confidence flag, ask user to retake |

### Monitoring Checklist

| Metric | Alert When |
|--------|------------|
| OCR success rate | < 95% |
| API response time | > 5s |
| Cache hit ratio | < 60% |
| Error rate | > 1% |
| Queue length | > 100 |
| DB connections | > 80% max |

---

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Client Layer (PWA)                          │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  Next.js App Router                                          │    │
│  │  ├── / (Landing)    ├── /app (Dashboard)  ├── /scan          │    │
│  │  ├── /products      ├── /reports          ├── /settings      │    │
│  │  └── /auth          └── /api (Route Handlers)                │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                              │                                       │
│              ┌───────────────┼───────────────┐                     │
│              ▼               ▼               ▼                     │
│  ┌───────────────────┐ ┌────────────────┐ ┌───────────────────┐   │
│  │ PaddleOCR MCP    │ │ Supabase       │ │ Groq Llama 4      │   │
│  │ Server           │ │ Client Library │ │ (Fallback/Smart)  │   │
│  │ - OCR Primary   │ │ Auth/DB/Storage│ │ - Complex receipts│   │
│  └───────────────────┘ └────────────────┘ └───────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     Supabase Cloud Platform                          │
│  ┌─────────────┐  ┌─────────────┐                                   │
│  │ Auth        │  │ Database    │                                   │
│  │ Server      │  │ (PostgreSQL)│                                   │
│  └─────────────┘  └─────────────┘                                   │
│                                                                      │
│  ┌───────────────────────────────────────────────────────────────┐ │
│  │  Edge Functions (Deno)                                         │ │
│  │  ├── /functions/v1/ocr/process                                │ │
│  │  ├── /functions/v1/products/match                              │ │
│  │  ├── /functions/v1/prices/alerts                               │ │
│  │  └── /functions/v1/reports/generate                            │ │
│  └───────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     Cloudflare R2                                   │
│  ┌─────────────┐  ┌─────────────┐                                   │
│  │ receipts    │  │ thumbnails  │                                   │
│  │ (Private)   │  │ (Private)   │                                   │
│  └─────────────┘  └─────────────┘                                   │
│                                                                      │
│  Zero egress fees | S3-compatible API | Signed URL access           │
└─────────────────────────────────────────────────────────────────────┘
                                    │
              ┌─────────────────────┴─────────────────────┐
              ▼                                           ▼
┌─────────────────────────┐                 ┌─────────────────────────┐
│  Groq Llama 4          │                 │  External APIs          │
│  - Low confidence      │                 │  ├── Exchange Rates      │
│  - Complex receipts   │                 │  └── Price Comparison   │
│  - Smart features     │                 └─────────────────────────┘
│  (10K req/day free)  │
└─────────────────────────┘
```

### Data Flow

```
User Captures Receipt
        │
        ▼
┌──────────────────┐
│ Camera API       │◄── User takes photo
│ (react-webcam)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐     ┌────────────────────┐
│ Image Preproc    │────►│ PaddleOCR MCP      │
│ (Enhancement)    │     │ (Primary OCR)      │
└────────┬─────────┘     └─────────┬──────────┘
         │                          │
         │              ┌────────────┴────────────┐
         │              ▼                         │
         │     ┌─────────────────┐     ┌──────────┴────────────┐
         │     │ Low Confidence │     │ High Confidence      │
         │     │ (<85%)         │     │ (>85%)                │
         │     └───────┬─────────┘     └──────────┬─────────┘
         │             │                           │
         └─────────────┴───────────┬───────────────┘
                                   │
                                   ▼
                         ┌─────────────────────┐
                         │ Groq Llama 4        │
                         │ (Fallback OCR)      │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ Data Parsing       │
                         │ • Store info       │
                         │ • Items            │
                         │ • Prices           │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ Product Matching    │
                         │ • Fuzzy search      │
                         │ • Normalization     │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ Cloudflare R2       │
                         │ • Upload image      │
                         │ • Generate signed URL │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ Database Insert     │
                         │ • Receipt           │
                         │ • Items             │
                         │ • Price history     │
                         │ • Signed URL        │
                         └─────────────────────┘
```

---

## Database Schema

### Users Table

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    timezone TEXT DEFAULT 'UTC',
    currency TEXT DEFAULT 'USD',
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

### Receipts Table

```sql
CREATE TABLE receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Store Information
    store_name TEXT,
    store_address TEXT,
    store_phone TEXT,
    store_id TEXT,
    
    -- Receipt Metadata
    receipt_number TEXT,
    purchase_date TIMESTAMPTZ,
    transaction_type TEXT DEFAULT 'purchase', -- purchase, refund, exchange
    
    -- Financial Data
    subtotal_amount DECIMAL(10, 2),
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    
    -- OCR Data
    raw_text TEXT,
    ocr_confidence DECIMAL(5, 2),
    ocr_provider TEXT, -- 'groq-scout', 'groq-maverick'
    
    -- Image
    image_path TEXT NOT NULL,
    thumbnail_path TEXT,
    
    -- Status
    status TEXT DEFAULT 'processing', -- processing, completed, failed, needs_review
    error_message TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_receipts_user ON receipts(user_id);
CREATE INDEX idx_receipts_purchase_date ON receipts(purchase_date);
CREATE INDEX idx_receipts_store ON receipts(store_name);
CREATE INDEX idx_receipts_status ON receipts(status);
CREATE INDEX idx_receipts_created_at ON receipts(created_at DESC);
```

### Products Table

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Product Information
    product_name TEXT NOT NULL,
    normalized_name TEXT NOT NULL, -- For fuzzy matching
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL, -- Default category for this product
    subcategory TEXT,
    brand TEXT,
    
    -- Unit Information
    unit_type TEXT, -- kg, lb, piece, liter, ml, etc.
    default_quantity DECIMAL(10, 3) DEFAULT 1,
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_user ON products(user_id);
CREATE INDEX idx_products_normalized ON products(normalized_name);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name ON products(product_name);
CREATE UNIQUE INDEX idx_products_user_name ON products(user_id, normalized_name);
```

**Category Reference:**
- Products have a `category_id` that points to `categories` table
- This is the **default** category for the product
- Receipt items can override this with `category_id_override`

### Receipt Items Table

```sql
CREATE TABLE receipt_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_id UUID NOT NULL REFERENCES receipts(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    
    -- Item Details (as extracted)
    item_name TEXT NOT NULL,
    item_name_normalized TEXT,
    quantity DECIMAL(10, 3) DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    unit TEXT, -- kg, piece, etc.
    
    -- Optional Fields
    description TEXT,
    department TEXT,
    
    -- Category (Hybrid Approach: Product Default + Override)
    -- If category_id_override is NULL, use product's category_id
    category_id_override UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Confidence Score
    extraction_confidence DECIMAL(5, 2),
    
    -- Status
    is_verified BOOLEAN DEFAULT FALSE,
    needs_review BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_receipt_items_receipt ON receipt_items(receipt_id);
CREATE INDEX idx_receipt_items_product ON receipt_items(product_id);
CREATE INDEX idx_receipt_items_category_override ON receipt_items(category_id_override);
```

**Category Logic:**
- If `category_id_override` is NOT NULL → Use override category
- If `category_id_override` is NULL → Use product's `category_id`
- Users can change category when reviewing receipt items

### Price History Table

```sql
CREATE TABLE price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
    
    -- Price Data
    price DECIMAL(10, 2) NOT NULL,
    quantity DECIMAL(10, 3) DEFAULT 1,
    unit_price DECIMAL(10, 2),
    currency TEXT DEFAULT 'USD',
    
    -- Store Information
    store_name TEXT,
    store_id TEXT,
    
    -- Purchase Date
    purchase_date TIMESTAMPTZ NOT NULL,
    
    -- Calculated Fields
    price_per_unit DECIMAL(10, 4),
    is_lowest_price BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_history_product ON price_history(product_id);
CREATE INDEX idx_price_history_user ON price_history(user_id);
CREATE INDEX idx_price_history_purchase_date ON price_history(purchase_date);
CREATE INDEX idx_price_history_store ON price_history(store_name);
CREATE INDEX idx_price_history_price ON price_history(price);
```

### Price Alerts Table

```sql
CREATE TABLE price_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    
    -- Alert Configuration
    alert_type TEXT NOT NULL, -- 'price_drop', 'price_threshold', 'any_change'
    target_price DECIMAL(10, 2),
    price_drop_percentage DECIMAL(5, 2),
    
    -- Notification
    is_active BOOLEAN DEFAULT TRUE,
    last_triggered_at TIMESTAMPTZ,
    notification_count INT DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_alerts_user ON price_alerts(user_id);
CREATE INDEX idx_price_alerts_product ON price_alerts(product_id);
CREATE INDEX idx_price_alerts_active ON price_alerts(is_active);
```

### Categories Table

```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Category Info
    name TEXT NOT NULL,
    icon TEXT DEFAULT 'tag',
    color TEXT DEFAULT '#3B82F6',
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Budget (Optional)
    monthly_budget DECIMAL(10, 2),
    
    -- Ordering
    sort_order INT DEFAULT 0,
    is_system BOOLEAN DEFAULT FALSE, -- System categories can't be deleted
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_user ON categories(user_id);
CREATE INDEX idx_categories_parent ON categories(parent_id);
```

### Reports Table

```sql
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Report Info
    name TEXT NOT NULL,
    report_type TEXT NOT NULL, -- 'daily', 'monthly', 'yearly', 'custom'
    
    -- Date Range
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Filters
    filters JSONB DEFAULT '{}',
    
    -- Data
    summary_data JSONB NOT NULL,
    category_breakdown JSONB,
    top_products JSONB,
    store_breakdown JSONB,
    price_trends JSONB,
    
    -- Export
    export_format TEXT, -- 'pdf', 'csv', 'xlsx'
    file_path TEXT,
    
    -- Timestamps
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

CREATE INDEX idx_reports_user ON reports(user_id);
CREATE INDEX idx_reports_generated_at ON reports(generated_at DESC);
```

### Refresh Tokens Table (Supabase Auth)

```sql
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);
```

---

## API Design

### REST API Endpoints

#### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/signup | Register new user |
| POST | /auth/login | Email/password login |
| POST | /auth/logout | Sign out |
| POST | /auth/refresh | Refresh access token |
| GET | /auth/session | Get current session |
| POST | /auth/reset-password | Request password reset |
| GET | /auth/oauth/providers | List available OAuth providers |
| GET | /auth/oauth/authorize | Initiate OAuth flow |

#### Receipts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/receipts | List receipts with pagination |
| POST | /api/receipts | Create new receipt (with image) |
| GET | /api/receipts/:id | Get receipt details |
| PUT | /api/receipts/:id | Update receipt |
| DELETE | /api/receipts/:id | Delete receipt |
| GET | /api/receipts/:id/image | Get receipt image |
| POST | /api/receipts/:id/process | Reprocess OCR |
| POST | /api/receipts/:id/verify | Mark as verified |

#### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List products |
| POST | /api/products | Create product |
| GET | /api/products/:id | Get product details |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/products/search | Search products |
| GET | /api/products/:id/history | Get price history |
| GET | /api/products/similar | Find similar products |

#### Price Alerts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/alerts | List price alerts |
| POST | /api/alerts | Create price alert |
| PUT | /api/alerts/:id | Update alert |
| DELETE | /api/alerts/:id | Delete alert |
| GET | /api/alerts/triggered | Get triggered alerts |

#### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports | List reports |
| POST | /api/reports/generate | Generate new report |
| GET | /api/reports/:id | Get report details |
| GET | /api/reports/:id/download | Download report |
| DELETE | /api/reports/:id | Delete report |

#### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/summary | Get dashboard summary |
| GET | /api/dashboard/charts/expenses | Get expense chart data |
| GET | /api/dashboard/charts/categories | Get category breakdown |
| GET | /api/dashboard/charts/stores | Get store breakdown |
| GET | /api/dashboard/recent | Get recent receipts |

#### Search

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/search | Unified search |
| GET | /api/search/products | Search products |
| GET | /api/search/receipts | Search receipts |
| GET | /api/search/stores | Search stores |

#### LLM Processing

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/llm/quality-check | Assess receipt image quality |
| POST | /api/llm/categorize | Predict product categories |
| POST | /api/llm/duplicates | Find duplicate receipts |
| POST | /api/llm/anomalies | Detect expense anomalies |
| POST | /api/llm/query | Natural language expense query |
| POST | /api/llm/process | Unified receipt processing |

### Request/Response Examples

#### Create Receipt

```typescript
// POST /api/receipts
// Content-Type: multipart/form-data

Request Body:
{
  image: File,
  force_cloud_ocr?: boolean,
  manual_store_name?: string,
  manual_date?: string
}

// Response
{
  success: true,
  data: {
    id: "uuid",
    store_name: "Walmart",
    total_amount: 45.67,
    purchase_date: "2024-01-15T10:30:00Z",
    items_count: 8,
    ocr_confidence: 0.92,
    status: "completed"
  }
}
```

#### Product Search

```typescript
// GET /api/products/search?q=milk&limit=10

// Response
{
  success: true,
  data: [
    {
      id: "uuid",
      product_name: "Whole Milk 1 Gallon",
      normalized_name: "whole milk",
      category: "Dairy",
      current_price: 3.49,
      average_price: 3.45,
      price_trend: "up",
      last_purchase_date: "2024-01-10"
    }
  ]
}
```

#### Dashboard Summary

```typescript
// GET /api/dashboard/summary?period=month

// Response
{
  success: true,
  data: {
    period: {
      start: "2024-01-01",
      end: "2024-01-31"
    },
    total_spent: 1234.56,
    total_receipts: 28,
    average_per_receipt: 44.09,
    category_breakdown: [
      { category: "Groceries", amount: 456.78, percentage: 37 },
      { category: "Dining", amount: 234.56, percentage: 19 },
      { category: "Shopping", amount: 189.00, percentage: 15 }
    ],
    daily_totals: [
      { date: "2024-01-01", amount: 45.67 },
      { date: "2024-01-02", amount: 78.90 }
    ],
    top_stores: [
      { name: "Walmart", amount: 345.67 },
      { name: "Target", amount: 234.56 }
    ],
    price_alerts: 3,
    recent_receipts: []
  }
}
```

---

## UI/UX Specifications

### Design System

#### Colors

```typescript
const colors = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554',
  },
  success: {
    light: '#86efac',
    DEFAULT: '#22c55e',
    dark: '#16a34a',
  },
  warning: {
    light: '#fde047',
    DEFAULT: '#eab308',
    dark: '#ca8a04',
  },
  danger: {
    light: '#fca5a5',
    DEFAULT: '#ef4444',
    dark: '#dc2626',
  },
}
```

#### Typography

| Element | Font | Size | Weight | Line Height |
|---------|------|------|--------|-------------|
| H1 | Inter | 2.5rem | 700 | 1.2 |
| H2 | Inter | 2rem | 700 | 1.25 |
| H3 | Inter | 1.5rem | 600 | 1.3 |
| H4 | Inter | 1.25rem | 600 | 1.4 |
| Body | Inter | 1rem | 400 | 1.5 |
| Small | Inter | 0.875rem | 400 | 1.5 |
| Caption | Inter | 0.75rem | 400 | 1.4 |

#### Spacing Scale

```css
--spacing-0: 0;
--spacing-1: 0.25rem;
--spacing-2: 0.5rem;
--spacing-3: 0.75rem;
--spacing-4: 1rem;
--spacing-5: 1.25rem;
--spacing-6: 1.5rem;
--spacing-8: 2rem;
--spacing-10: 2.5rem;
--spacing-12: 3rem;
--spacing-16: 4rem;
--spacing-20: 5rem;
```

#### Border Radius

```css
--radius-sm: 0.25rem;
--radius-md: 0.375rem;
--radius-lg: 0.5rem;
--radius-xl: 0.75rem;
--radius-2xl: 1rem;
--radius-full: 9999px;
```

### Component Specifications

#### Button Variants

| Variant | Background | Text | Border |
|---------|------------|------|--------|
| Primary | primary-600 | white | none |
| Secondary | secondary-100 | secondary-900 | none |
| Outline | transparent | primary-600 | primary-600 |
| Ghost | transparent | gray-700 | none |
| Destructive | danger-600 | white | none |

#### Touch Targets

- **Minimum**: 44x44px (mobile)
- **Recommended**: 48x48px
- **Icons**: 24x24px with 12px padding

#### Spinner Sizes

| Size | Usage |
|------|-------|
| sm (16px) | Inline text loading |
| md (24px) | Button loading, small cards |
| lg (32px) | Page loading |
| xl (48px) | Full-screen loading |

### Responsive Breakpoints

| Breakpoint | Width | Usage |
|------------|-------|-------|
| xs | 0-639px | Mobile portrait |
| sm | 640-767px | Mobile landscape |
| md | 768-1023px | Tablet portrait |
| lg | 1024-1279px | Tablet landscape / Small desktop |
| xl | 1280-1535px | Desktop |
| 2xl | 1536px+ | Large desktop |

### Mobile PWA Specifications

PWAs should NOT be a 1:1 desktop copy. Mobile requires specific optimizations for touch, gestures, and mobile use patterns.

#### Mobile vs Desktop Patterns

| Aspect | Desktop | Mobile PWA |
|--------|---------|------------|
| Navigation | Sidebar | Bottom navigation bar |
| Layout | Multi-column | Single column, stacked |
| Modals | Centered dialogs | Bottom sheets |
| Scanning | File picker | Camera-first interface |
| Interactions | Click-focused | Touch + swipe gestures |
| Offline | Nice-to-have | Critical requirement |

#### Mobile-Specific Components

##### Bottom Navigation Bar

```tsx
// Primary mobile navigation (4 items max)
const bottomNavItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: Scan, label: 'Scan', href: '/scan' },
  { icon: Receipt, label: 'Receipts', href: '/receipts' },
  { icon: More, label: 'More', href: '/settings' },
]
```

- Fixed at bottom of viewport
- Thumb-reachable (critical for one-handed use)
- 4 items max for easy touch targets
- Active state with indicator

##### Floating Action Button (FAB)

```tsx
// Primary action: Receipt scan
<FloatingActionButton>
  <CameraIcon className="w-6 h-6" />
</FloatingActionButton>
```

- Fixed position, bottom-right or center-bottom
- Primary action: Scan receipt
- 56x56px touch target minimum
- Elevation shadow for visual hierarchy

##### Bottom Sheet

```tsx
// Native mobile modal experience
<BottomSheet
  snapPoints={[0.5, 0.75, 1]}
  onClose={handleClose}
>
  <SheetContent>
    <ReceiptEditForm />
  </SheetContent>
</BottomSheet>
```

- Modal that slides up from bottom
- Pull down to dismiss
- Drag to resize (snap points)
- Native iOS/Android feel

##### Swipe Actions

```tsx
// Swipe left/right on list items
<SwipeAction left={editAction} right={deleteAction}>
  <ReceiptCard receipt={receipt} />
</SwipeAction>
```

- Swipe left: Secondary action (edit, archive)
- Swipe right: Primary action (delete with confirmation)
- Haptic feedback on swipe completion

#### Mobile Gestures

| Gesture | Action | Feedback |
|---------|--------|----------|
| Tap | Select/open item | Ripple effect |
| Long press | Context menu | Vibration |
| Swipe left | Secondary action | Haptic tick |
| Swipe right | Delete/dismiss | Shake animation |
| Pull down | Refresh | Loading spinner |
| Pull up | Load more | Auto-trigger |
| Pinch | Zoom images | Smooth scale |
| Two-finger swipe | Navigate back | Back animation |

#### Touch Target Requirements

| Element | Size | Padding | Purpose |
|---------|------|---------|---------|
| Primary buttons | 48x48px | 12px | Main actions |
| Secondary buttons | 44x44px | 8px | Secondary actions |
| Icon buttons | 48x48px | 12px | Icon-only actions |
| List items | Full width x 56px | 16px horizontal | Navigation |
| Form inputs | Full width x 48px | 12px | Data entry |

#### Offline-First Strategy

| Priority | Feature | Offline Behavior |
|----------|---------|------------------|
| Critical | Receipt scanning | Queue, sync when online |
| High | View receipts | Show cached data |
| Medium | Search/filter | Fallback to basic search |
| Low | Analytics | Batch sync |

```tsx
// Service Worker Strategy
const swConfig = {
  globPatterns: ['/**/*.{js,css,html,ico,png,svg}'],
  runtimeCaching: [
    {
      urlPattern: /\/api\/receipts/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'receipts-cache',
        expiration: { maxEntries: 100, maxAgeSeconds: 86400 },
      },
    },
  ],
}
```

#### Install Prompt

```tsx
// BeforeInstallPrompt handler
useEffect(() => {
  const handleBeforeInstall = (e: BeforeInstallPromptEvent) => {
    e.preventDefault()
    deferredPrompt.current = e
    setShowInstallPrompt(true)
  }
  window.addEventListener('beforeinstallprompt', handleBeforeInstall)
}, [])

// Show FAB or banner when prompt is ready
```

#### Authentication Flow

```tsx
// Mobile-first auth (avoid redirects)
const MobileAuthFlow = () => (
  <div className="min-h-screen flex flex-col">
    <Logo />
    <Form>
      <Input type="email" label="Email" />
      <Input type="password" label="Password" />
      <Button>Sign In</Button>
    </Form>
    <BiometricButton onPress={handleBiometric} />
  </div>
)
```

- Full-screen mobile auth page
- Biometric auth (Face ID / Touch ID)
- Social login buttons (Google, Apple)
- No redirects, inline flow

#### Camera Integration

```tsx
// Full-screen camera for receipt scanning
const ReceiptCamera = () => (
  <div className="fixed inset-0 z-50">
    <Camera
      onCapture={handleImageCapture}
      aspectRatio={4/3}
      flash={cameraSettings.flash}
    />
    <Overlay>
      <ScanFrame />
      <CaptureButton onPress={capture} />
      <GalleryButton onPress={pickFromGallery} />
    </Overlay>
  </div>
)
```

- Full-screen camera overlay
- Guided scan frame (receipt boundaries)
- Auto-flash toggle
- Quick gallery access
- Multi-shot mode (optional)

#### Mobile Performance

| Metric | Target | Optimization |
|--------|--------|--------------|
| LCP | < 2.5s | Next.js Image, code splitting |
| FID | < 100ms | Minimal main thread work |
| CLS | < 0.1 | Explicit image dimensions |
| TTI | < 3s | Service worker precache |
| PWA install | < 30s | Critical CSS inline |

### Page Layouts

#### Mobile Layout

```
┌─────────────────────────────────────┐
│  ┌───────────────────────────────┐  │
│  │           Header               │  │
│  │  ← Back    Title    Menu ⋮    │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │                               │  │
│  │        Main Content           │  │
│  │                               │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  ┌───┐  ┌───┐  ┌───┐  ┌───┐  │  │
│  │  │Home│  │Scan│  │Stats│ │More│  │  │
│  │  └───┘  └───┘  └───┘  └───┘  │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

#### Desktop Layout

```
┌─────────────────────────────────────────────────────────────┐
│ Header: Logo | Search | Notifications | User Avatar         │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                  │
│  Sidebar │              Main Content                        │
│  ─────── │                                                  │
│  • Home  │                                                  │
│  • Scan  │                                                  │
│  • Items │                                                  │
│  • Stats │                                                  │
│  • Alerts│                                                  │
│  • Reports│                                                  │
│  • Settings│                                                 │
│          │                                                  │
├──────────┴──────────────────────────────────────────────────┤
│ Footer: Privacy | Terms | Support                          │
└─────────────────────────────────────────────────────────────┘
```

---

## OCR Pipeline

### Receipt Image Upload Specification

#### Frontend Configuration

```html
<input
  type="file"
  accept="image/*"
  capture="environment"
/>
```

**Rules:**
- `accept="image/*"` → Allow all image formats (future-proof)
- `capture="environment"` → Opens back camera on mobile
- Desktop → Normal file picker
- Mobile → Camera + Gallery

> ⚠️ **Important:** Frontend = UX only. Security enforcement must happen on backend.

#### Backend Validation (Required)

Allow only these MIME types:

| MIME Type | Description |
|-----------|-------------|
| `image/jpeg` | JPEG format |
| `image/jpg` | JPEG format (alternative extension) |
| `image/png` | PNG format |
| `image/webp` | WebP format |
| `image/heic` | HEIC format (iPhone) |

Reject all other file types immediately.

#### Image Processing Pipeline

After upload:

```typescript
interface ImageProcessingResult {
  processedImage: Buffer;
  originalFormat: string;
  outputFormat: 'image/jpeg' | 'image/webp';
  width: number;
  height: number;
  fileSize: number;
  quality: number;
  metadataStripped: boolean;
}

interface ProcessingSteps {
  1: { step: 'mime_detection'; status: 'completed'; }
  2: { step: 'format_conversion'; output: 'JPEG or WebP'; }
  3: { step: 'resizing'; maxWidth: 1600; maintainAspectRatio: true; }
  4: { step: 'compression'; quality: 0.75-0.85; }
  5: { step: 'metadata_removal'; exifStripped: true; }
}
```

**Processing Steps:**
1. **Detect MIME type** - Verify against allowed list
2. **Convert all images** → **JPEG or WebP** (WebP preferred for smaller size)
3. **Resize** (max width: 1600px, maintain aspect ratio)
4. **Compress** (75-85% quality)
5. **Strip EXIF metadata** (privacy + smaller size)

#### Mobile UX Optimization

Recommended UI pattern:

```
┌─────────────────────────────────────┐
│                                     │
│      [ Camera Preview Area ]        │
│                                     │
│  ┌───────────────────────────────┐  │
│  │    📸  Take Photo             │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │    📁  Upload from Gallery    │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

**Guidelines:**
- Primary button → **Take Photo** (camera icon)
- Secondary button → **Upload from Gallery** (folder icon)
- Hide raw file input
- Trigger file input programmatically

#### Architecture Principle

- No desktop/mobile split logic
- Single unified upload flow
- Backend normalization controls everything

**Benefits:**
- ✅ Scalable
- ✅ Secure
- ✅ OCR-ready
- ✅ Production-ready for Receipt SaaS

### Image Preprocessing (Post-Upload)

```typescript
interface ImagePreprocessingResult {
  processedImage: Blob;
  brightness: number;
  contrast: number;
  rotation: number;
  isValid: boolean;
}

async function preprocessImage(file: File): Promise<ImagePreprocessingResult> {
  // 1. Load image
  // 2. Convert to grayscale
  // 3. Adjust contrast
  // 4. Remove noise
  // 5. Detect and correct rotation
  // 6. Crop to receipt boundary
  // 7. Resize if too large
}
```

### Groq Vision OCR System

#### Model Configuration

| Model | Model ID | Speed | Input | Output | Free Tier |
|-------|----------|-------|-------|--------|-----------|
| **Primary** | `meta-llama/llama-4-scout-17b-16e-instruct` | 750 TPS | $0.11/1M | $0.34/1M | 10K requests/day |
| **Fallback** | `meta-llama/llama-4-maverick-17b-128e-instruct` | 600 TPS | $0.20/1M | $0.60/1M | 5K requests/day |

#### Model Fallback System Architecture

```typescript
// lib/ocr/model-fallback.ts

import { Redis } from '@upstash/redis';
import { LRUCache } from 'lru-cache';

interface ModelConfig {
  modelId: string;
  maxRequestsPerDay: number;
  requestLimit: number;
  cooldownMs: number;
  retryAttempts: number;
  timeoutMs: number;
}

interface UsageTracker {
  requestsToday: number;
  lastResetDate: string;
  consecutiveFailures: number;
  lastUsedAt: number;
}

interface FallbackConfig {
  primary: ModelConfig;
  fallback: ModelConfig;
  globalRateLimit: number;
  cycleEnabled: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

const DEFAULT_CONFIG: FallbackConfig = {
  primary: {
    modelId: 'meta-llama/llama-4-scout-17b-16e-instruct',
    maxRequestsPerDay: 10000,
    requestLimit: 9500,
    cooldownMs: 1000,
    retryAttempts: 3,
    timeoutMs: 30000
  },
  fallback: {
    modelId: 'meta-llama/llama-4-maverick-17b-128e-instruct',
    maxRequestsPerDay: 5000,
    requestLimit: 4750,
    cooldownMs: 2000,
    retryAttempts: 2,
    timeoutMs: 45000
  },
  globalRateLimit: 100,
  cycleEnabled: true,
  logLevel: 'info'
};

class ModelFallbackSystem {
  private redis: Redis;
  private localCache: LRUCache<string, UsageTracker>;
  private config: FallbackConfig;
  private switchHistory: Array<{
    timestamp: number;
    fromModel: string;
    toModel: string;
    reason: string;
  }>;
  private metrics: {
    totalRequests: number;
    primarySuccess: number;
    fallbackSuccess: number;
    totalFailures: number;
    switchCount: number;
  };

  constructor(config: Partial<FallbackConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!
    });
    this.localCache = new LRUCache({
      max: 100,
      ttl: 60 * 1000
    });
    this.switchHistory = [];
    this.metrics = {
      totalRequests: 0,
      primarySuccess: 0,
      fallbackSuccess: 0,
      totalFailures: 0,
      switchCount: 0
    };
  }

  async getUsage(modelId: string): Promise<UsageTracker> {
    const cacheKey = `usage:${modelId}`;
    const today = new Date().toISOString().split('T')[0];
    const cached = this.localCache.get<UsageTracker>(cacheKey);
    
    if (cached && cached.lastResetDate === today) {
      return cached;
    }

    const stored = await this.redis.hgetall<UsageTracker>(`model_usage:${modelId}`);
    const usage: UsageTracker = stored || {
      requestsToday: 0,
      lastResetDate: today,
      consecutiveFailures: 0,
      lastUsedAt: 0
    };

    if (usage.lastResetDate !== today) {
      await this.resetDailyUsage(modelId);
      usage.requestsToday = 0;
      usage.lastResetDate = today;
    }

    this.localCache.set(cacheKey, usage);
    return usage;
  }

  async incrementUsage(modelId: string): Promise<void> {
    const key = `model_usage:${modelId}`;
    await this.redis.hincrby(key, 'requestsToday', 1);
    await this.redis.hset(key, 'lastUsedAt', Date.now());
    
    this.localCache.delete(`usage:${modelId}`);
  }

  async resetDailyUsage(modelId: string): Promise<void> {
    const key = `model_usage:${modelId}`;
    await this.redis.hset(key, {
      requestsToday: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      consecutiveFailures: 0
    });
  }

  async incrementFailures(modelId: string): Promise<void> {
    const key = `model_usage:${modelId}`;
    await this.redis.hincrby(key, 'consecutiveFailures', 1);
  }

  async resetFailures(modelId: string): Promise<void> {
    const key = `model_usage:${modelId}`;
    await this.redis.hset(key, 'consecutiveFailures', 0);
  }

  async isModelAvailable(modelId: string): Promise<boolean> {
    const usage = await this.getUsage(modelId);
    const config = modelId === this.config.primary.modelId 
      ? this.config.primary 
      : this.config.fallback;
    
    return usage.requestsToday < config.requestLimit;
  }

  async getActiveModel(): Promise<string> {
    const primaryUsage = await this.getUsage(this.config.primary.modelId);
    const fallbackUsage = await this.getUsage(this.config.fallback.modelId);
    
    const primaryAvailable = primaryUsage.requestsToday < this.config.primary.requestLimit;
    const fallbackAvailable = fallbackUsage.requestsToday < this.config.fallback.requestLimit;
    
    if (primaryAvailable) {
      return this.config.primary.modelId;
    }
    
    if (fallbackAvailable) {
      this.log('warn', `Primary model limit reached, switching to fallback`);
      this.recordSwitch(this.config.primary.modelId, this.config.fallback.modelId, 'limit_reached');
      return this.config.fallback.modelId;
    }
    
    if (this.config.cycleEnabled) {
      this.log('warn', 'Both models at limit, initiating cyclic fallback');
      this.recordSwitch(this.config.fallback.modelId, this.config.primary.modelId, 'cycle_fallback');
      return this.config.primary.modelId;
    }
    
    throw new Error('All models have exceeded their usage limits');
  }

  async processWithFallback(
    imageBuffer: Buffer,
    prompt: string,
    userId: string
  ): Promise<OCRResult> {
    this.metrics.totalRequests++;
    const startTime = Date.now();
    
    const activeModel = await this.getActiveModel();
    const config = activeModel === this.config.primary.modelId
      ? this.config.primary
      : this.config.fallback;

    let lastError: Error | null = null;
    let usedModel = activeModel;

    for (let attempt = 0; attempt <= config.retryAttempts; attempt++) {
      try {
        const result = await this.callGroqVisionAPI(
          imageBuffer,
          prompt,
          activeModel,
          config.timeoutMs
        );

        await this.incrementUsage(activeModel);
        await this.resetFailures(activeModel);

        if (activeModel === this.config.primary.modelId) {
          this.metrics.primarySuccess++;
        } else {
          this.metrics.fallbackSuccess++;
        }

        this.log('info', `OCR completed with ${activeModel} in ${Date.now() - startTime}ms`);
        return result;
      } catch (error) {
        lastError = error as Error;
        this.log('error', `Attempt ${attempt + 1} failed with ${activeModel}: ${lastError.message}`);
        
        if (attempt < config.retryAttempts) {
          await this.incrementFailures(activeModel);
          await this.sleep(config.cooldownMs * (attempt + 1));
        }
      }
    }

    this.metrics.totalFailures++;

    if (usedModel !== this.config.fallback.modelId && await this.isModelAvailable(this.config.fallback.modelId)) {
      this.log('warn', `Falling back to ${this.config.fallback.modelId}`);
      this.recordSwitch(usedModel, this.config.fallback.modelId, 'failure_fallback');
      this.metrics.switchCount++;
      
      return this.processWithFallback(imageBuffer, prompt, userId);
    }

    throw new Error(`All models failed: ${lastError?.message}`);
  }

  private async callGroqVisionAPI(
    imageBuffer: Buffer,
    prompt: string,
    modelId: string,
    timeoutMs: number
  ): Promise<OCRResult> {
    const base64Image = imageBuffer.toString('base64');
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model: modelId,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_completion_tokens: 4096,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      const parsed = JSON.parse(content);
      return {
        text: parsed.receipt_text || content,
        confidence: parsed.confidence || 0.95,
        items: parsed.items || [],
        store: parsed.store || {},
        rawResponse: content
      };
    } catch {
      return {
        text: content,
        confidence: 0.9,
        items: [],
        store: {},
        rawResponse: content
      };
    }
  }

  private recordSwitch(fromModel: string, toModel: string, reason: string): void {
    this.switchHistory.push({
      timestamp: Date.now(),
      fromModel,
      toModel,
      reason
    });

    this.metrics.switchCount++;

    this.log('info', `Model switch: ${fromModel} -> ${toModel} (${reason})`);
  }

  async getSystemStatus(): Promise<{
    primary: UsageTracker;
    fallback: UsageTracker;
    metrics: typeof this.metrics;
    recentSwitches: typeof this.switchHistory;
    isHealthy: boolean;
  }> {
    const [primary, fallback] = await Promise.all([
      this.getUsage(this.config.primary.modelId),
      this.getUsage(this.config.fallback.modelId)
    ]);

    return {
      primary,
      fallback,
      metrics: { ...this.metrics },
      recentSwitches: this.switchHistory.slice(-10),
      isHealthy: primary.requestsToday < this.config.primary.requestLimit || 
                 fallback.requestsToday < this.config.fallback.requestLimit
    };
  }

  async getMetrics(): Promise<typeof this.metrics> {
    return { ...this.metrics };
  }

  private log(level: 'debug' | 'info' | 'warn' | 'error', message: string): void {
    const levels = ['debug', 'info', 'warn', 'error'];
    if (levels.indexOf(level) >= levels.indexOf(this.config.logLevel)) {
      console.log(`[OCR][${level.toUpperCase()}] ${message}`);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const modelFallbackSystem = new ModelFallbackSystem();
export type { OCRResult, FallbackConfig, UsageTracker };
```

#### Rate Limiting Protection

```typescript
// lib/ocr/rate-limiter.ts

import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const rateLimiter = new Ratelimit({
  redis: new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!
  }),
  limiter: Ratelimit.slidingWindow(100, '1 m'),
  analytics: true,
  prefix: 'ocr-rate-limit'
});

export async function checkRateLimit(userId: string): Promise<{
  success: boolean;
  remaining: number;
  resetTime: number;
}> {
  const { success, limit, reset, remaining } = await rateLimiter.limit(userId);
  
  return {
    success,
    remaining,
    resetTime: reset
  };
}
```

#### Usage Tracking Dashboard

```typescript
// lib/ocr/usage-dashboard.ts

interface DailyUsageStats {
  date: string;
  primaryRequests: number;
  fallbackRequests: number;
  totalTokens: number;
  cost: number;
  successRate: number;
  avgProcessingTime: number;
}

interface ModelPerformance {
  modelId: string;
  totalRequests: number;
  successRate: number;
  avgLatency: number;
  avgConfidence: number;
  costPerRequest: number;
}

export async function getUsageStats(
  startDate: string,
  endDate: string
): Promise<DailyUsageStats[]> {
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!
  });

  const dates = getDateRange(startDate, endDate);
  const stats: DailyUsageStats[] = [];

  for (const date of dates) {
    const data = await redis.hgetall(`usage_stats:${date}`);
    if (data) {
      stats.push({
        date,
        primaryRequests: data.primaryRequests || 0,
        fallbackRequests: data.fallbackRequests || 0,
        totalTokens: data.totalTokens || 0,
        cost: parseFloat(data.cost || '0'),
        successRate: parseFloat(data.successRate || '0'),
        avgProcessingTime: parseFloat(data.avgProcessingTime || '0')
      });
    }
  }

  return stats;
}

export async function getModelPerformance(): Promise<ModelPerformance[]> {
  const metrics = await modelFallbackSystem.getMetrics();
  
  const totalPrimary = metrics.primarySuccess;
  const totalFallback = metrics.fallbackSuccess;
  const totalRequests = metrics.totalRequests;

  return [
    {
      modelId: 'meta-llama/llama-4-scout-17b-16e-instruct',
      totalRequests: totalPrimary,
      successRate: totalRequests > 0 ? totalPrimary / totalRequests : 0,
      avgLatency: 750,
      avgConfidence: 0.95,
      costPerRequest: 0.00022
    },
    {
      modelId: 'meta-llama/llama-4-maverick-17b-128e-instruct',
      totalRequests: totalFallback,
      successRate: totalRequests > 0 ? totalFallback / totalRequests : 0,
      avgLatency: 600,
      avgConfidence: 0.97,
      costPerRequest: 0.00080
    }
  ];
}
```

#### Unit Tests

```typescript
// tests/ocr/model-fallback.test.ts

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ModelFallbackSystem } from '../../lib/ocr/model-fallback';

describe('ModelFallbackSystem', () => {
  let system: ModelFallbackSystem;
  let mockRedis: any;
  
  beforeEach(() => {
    mockRedis = {
      hgetall: vi.fn().mockResolvedValue({
        requestsToday: 100,
        lastResetDate: new Date().toISOString().split('T')[0],
        consecutiveFailures: 0
      }),
      hincrby: vi.fn().mockResolvedValue(1),
      hset: vi.fn().mockResolvedValue('OK')
    };
    
    system = new ModelFallbackSystem({
      primary: {
        modelId: 'llama-4-scout',
        maxRequestsPerDay: 10000,
        requestLimit: 9500,
        cooldownMs: 100,
        retryAttempts: 2,
        timeoutMs: 5000
      },
      fallback: {
        modelId: 'llama-4-maverick',
        maxRequestsPerDay: 5000,
        requestLimit: 4750,
        cooldownMs: 200,
        retryAttempts: 1,
        timeoutMs: 10000
      },
      cycleEnabled: true,
      logLevel: 'error'
    });
    
    (system as any).redis = mockRedis;
  });

  describe('getActiveModel', () => {
    it('should return primary model when under limit', async () => {
      const model = await system.getActiveModel();
      expect(model).toBe('llama-4-scout');
    });

    it('should switch to fallback when primary limit reached', async () => {
      mockRedis.hgetall.mockResolvedValue({
        requestsToday: 9600,
        lastResetDate: new Date().toISOString().split('T')[0],
        consecutiveFailures: 0
      });

      const model = await system.getActiveModel();
      expect(model).toBe('llama-4-maverick');
    });

    it('should cycle back to primary when both limits reached', async () => {
      mockRedis.hgetall.mockResolvedValue({
        requestsToday: 9600,
        lastResetDate: new Date().toISOString().split('T')[0],
        consecutiveFailures: 0
      });

      const model = await system.getActiveModel();
      expect(model).toBe('llama-4-scout');
    });

    it('should throw error when all models exhausted', async () => {
      system = new ModelFallbackSystem({
        ...(system as any).config,
        cycleEnabled: false
      });
      (system as any).redis = mockRedis;

      await expect(system.getActiveModel()).rejects.toThrow(
        'All models have exceeded their usage limits'
      );
    });
  });

  describe('processWithFallback', () => {
    it('should successfully process with primary model', async () => {
      const imageBuffer = Buffer.from('test image');
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{
            message: {
              content: JSON.stringify({
                receipt_text: 'Test receipt',
                confidence: 0.95
              })
            }
          }]
        })
      });

      const result = await system.processWithFallback(
        imageBuffer,
        'Extract receipt data',
        'user-123'
      );

      expect(result.text).toBe('Test receipt');
      expect(result.confidence).toBe(0.95);
    });

    it('should fallback to secondary model on failure', async () => {
      const imageBuffer = Buffer.from('test image');
      let callCount = 0;
      
      global.fetch = vi.fn().mockImplementation(() => {
        callCount++;
        if (callCount === 1) {
          throw new Error('API error');
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            choices: [{
              message: {
                content: JSON.stringify({
                  receipt_text: 'Fallback result',
                  confidence: 0.92
                })
              }
            }]
          })
        });
      });

      const result = await system.processWithFallback(
        imageBuffer,
        'Extract receipt data',
        'user-123'
      );

      expect(result.text).toBe('Fallback result');
      expect(callCount).toBe(2);
    });
  });

  describe('usage tracking', () => {
    it('should increment usage counter', async () => {
      await system.incrementUsage('llama-4-scout');
      
      expect(mockRedis.hincrby).toHaveBeenCalledWith(
        expect.stringContaining('llama-4-scout'),
        'requestsToday',
        1
      );
    });

    it('should track metrics correctly', async () => {
      const metrics = await system.getMetrics();
      
      expect(metrics).toHaveProperty('totalRequests');
      expect(metrics).toHaveProperty('primarySuccess');
      expect(metrics).toHaveProperty('fallbackSuccess');
      expect(metrics).toHaveProperty('totalFailures');
      expect(metrics).toHaveProperty('switchCount');
    });
  });
});
```

#### API Documentation

```markdown
# OCR Model Fallback System API

## ModelFallbackSystem

### Constructor
```typescript
new ModelFallbackSystem(config?: Partial<FallbackConfig>)
```

### Methods

#### getActiveModel()
Returns the currently available model based on usage limits.
```typescript
async getActiveModel(): Promise<string>
```

#### processWithFallback()
Process image with automatic fallback to secondary model.
```typescript
async processWithFallback(
  imageBuffer: Buffer,
  prompt: string,
  userId: string
): Promise<OCRResult>
```

#### getUsage()
Get current usage statistics for a model.
```typescript
async getUsage(modelId: string): Promise<UsageTracker>
```

#### getSystemStatus()
Get comprehensive system health and usage status.
```typescript
async getSystemStatus(): Promise<SystemStatus>
```

#### getMetrics()
Get aggregated performance metrics.
```typescript
async getMetrics(): Promise<Metrics>
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `primary.modelId` | string | `llama-4-scout` | Primary model identifier |
| `primary.requestLimit` | number | 9500 | Soft limit before fallback |
| `primary.retryAttempts` | number | 3 | Retry attempts on failure |
| `primary.timeoutMs` | number | 30000 | Request timeout in ms |
| `fallback.modelId` | string | `llama-4-maverick` | Fallback model identifier |
| `fallback.requestLimit` | number | 4750 | Soft limit before cycling |
| `cycleEnabled` | boolean | true | Enable cyclic fallback |
| `logLevel` | string | `info` | Logging verbosity |
```

### Usage Example

```typescript
import { modelFallbackSystem } from '@/lib/ocr/model-fallback';

async function processReceipt(imageBuffer: Buffer) {
  const result = await modelFallbackSystem.processWithFallback(
    imageBuffer,
    `Extract receipt data as JSON with fields:
     - store_name
     - items: [{name, quantity, price}]
     - total
     - date
     - confidence: 0-1`,
    'user-123'
  );

  console.log('OCR Result:', result);
}

async function monitorUsage() {
  const status = await modelFallbackSystem.getSystemStatus();
  console.log('Primary Usage:', status.primary.requestsToday);
  console.log('Fallback Usage:', status.fallback.requestsToday);
  console.log('Success Rate:', 
    (status.metrics.primarySuccess + status.metrics.fallbackSuccess) / 
    status.metrics.totalRequests * 100 + '%'
  );
}
```
```

### Receipt Parsing Algorithm

```typescript
interface ParsedReceipt {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  receiptNumber: string;
  purchaseDate: Date;
  items: ParsedItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
}

function parseReceipt(rawText: string, confidence: number): ParsedReceipt {
  const lines = rawText.split('\n');
  
  // 1. Extract store name (usually first non-empty line)
  const storeName = extractStoreName(lines);
  
  // 2. Extract date (multiple patterns)
  const purchaseDate = extractDate(lines);
  
  // 3. Extract receipt number
  const receiptNumber = extractReceiptNumber(lines);
  
  // 4. Extract phone number
  const storePhone = extractPhone(lines);
  
  // 5. Extract address
  const storeAddress = extractAddress(lines);
  
  // 6. Extract items (lines with prices)
  const items = extractItems(lines);
  
  // 7. Extract totals
  const { subtotal, tax, discount, total } = extractTotals(lines);
  
  return {
    storeName,
    storeAddress,
    storePhone,
    receiptNumber,
    purchaseDate,
    items,
    subtotal,
    tax,
    discount,
    total,
    currency: detectCurrency(rawText)
  };
}
```

### Product Matching Algorithm

```typescript
// Algorithm location: src/lib/products/matching.ts

interface ProductMatch {
  productId: string;
  productName: string;
  confidence: number;
}

async function matchProduct(
  itemName: string,
  userId: string
): Promise<ProductMatch | null> {
  const normalized = normalizeProductName(itemName);
  
  // 1. Exact match
  const exactMatch = await findProductByName(normalized, userId);
  if (exactMatch) return { ...exactMatch, confidence: 1.0 };
  
  // 2. Fuzzy match using normalized name
  const fuzzyMatches = await searchProducts(normalized, userId, 5);
  if (fuzzyMatches.length > 0) {
    const best = fuzzyMatches[0];
    return { ...best, confidence: 0.85 };
  }
  
  // 3. Partial match
  const partialMatches = await partialSearchProducts(itemName, userId);
  if (partialMatches.length > 0) {
    const best = partialMatches[0];
    return { ...best, confidence: 0.6 };
  }
  
  return null;
}

function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\b(a|an|the|of|for|with)\b/g, '')
    .trim();
}
```

### LLM-Powered Smart Processing

We leverage Groq's Llama 4 models for intelligent automation across the entire receipt processing pipeline.

#### Smart Product Creation

```typescript
// lib/llm/product-intelligence.ts
// Uses Groq API with model: meta-llama/llama-4-scout-17b-16e-instruct

interface CategoryPrediction {
  categoryId: string;
  categoryName: string;
  confidence: number;
  reasoning: string;
}

interface ReceiptContext {
  storeName: string;
  storeType: string;
  otherItems: string[];
  totalAmount: number;
  currency: string;
}

async function smartCreateProduct(
  itemName: string,
  context: ReceiptContext
): Promise<{ product: Product; prediction: CategoryPrediction }> {
  // 1. Check Redis cache first using `predictCategory` to avoid unnecessary LLM calls.
  // 2. If no cache, call Groq API with the prompt below.
  const prompt = `You are a product categorization expert. Analyze the product and predict its category.

Product: "${itemName}"
Store: "${context.storeName}" (${context.storeType})
Other items on receipt: ${JSON.stringify(context.otherItems)}
Total amount: ${context.currency} ${context.totalAmount}

Available categories:
- Groceries (food, household items, daily necessities)
- Dining (restaurants, cafes, food delivery)
- Shopping (clothing, electronics, general merchandise)
- Transportation (fuel, taxi, public transit, parking)
- Entertainment (movies, games, streaming, hobbies)
- Health (pharmacy, medical, fitness)
- Utilities (electricity, water, internet, phone)
- Other (uncategorized)

Return JSON:
{
  "category_name": "Dining",
  "confidence": 0.92,
  "reasoning": "Starbucks is a coffee shop chain, commonly associated with dining/cafes"
}`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    response_format: { type: 'json_object' }
  });

  const prediction = JSON.parse(response.choices[0].message.content);
  const category = await getCategoryByName(prediction.category_name);

  const product = await createProduct({
    name: itemName,
    normalized_name: normalizeProductName(itemName),
    category_id: category?.id || null,
    llm_category_confidence: prediction.confidence
  });

  return { product, prediction: { ...prediction, categoryId: category?.id } };
}
```

#### Receipt Quality Assessment

```typescript
// lib/llm/quality-assessment.ts

interface QualityScore {
  overall: number; // 0-100
  readability: number;
  completeness: number;
  clarity: number;
  suggestions: string[];
  needsRetake: boolean;
}

async function assessReceiptQuality(imageBuffer: Buffer): Promise<QualityScore> {
  const base64Image = imageBuffer.toString('base64');

  const prompt = `Analyze this receipt image and assess its quality for OCR processing.

Evaluate:
1. readability - Is text clear and legible?
2. completeness - Are all key elements visible (store, items, total)?
3. clarity - Is the image in focus, well-lit, not blurred?

Return JSON:
{
  "readability": 85,
  "completeness": 90,
  "clarity": 80,
  "suggestions": [
    "Image is slightly blurry, hold device steady",
    "Good lighting on receipt text"
  ],
  "needsRetake": false
}`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct',
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
      ]
    }],
    temperature: 0.1,
    response_format: { type: 'json_object' }
  });

  const assessment = JSON.parse(response.choices[0].message.content);
  const overall = Math.round(
    (assessment.readability + assessment.completeness + assessment.clarity) / 3
  );

  return {
    ...assessment,
    overall,
    needsRetake: overall < 70
  };
}
```

#### Duplicate Detection

```typescript
// lib/llm/duplicate-detection.ts

interface DuplicateMatch {
  receiptId: string;
  similarity: number;
  reason: string;
  confidence: number;
}

async function findDuplicateReceipts(
  currentReceipt: Receipt,
  userId: string
): Promise<DuplicateMatch[]> {
  const prompt = `Check if this receipt is a duplicate of any recent receipts.

Current receipt:
- Store: ${currentReceipt.store_name}
- Date: ${currentReceipt.purchase_date}
- Total: $${currentReceipt.total}
- Items: ${currentReceipt.items.map(i => i.item_name).join(', ')}

Find duplicates based on:
1. Same store on same date
2. Similar total amount (±10%)
3. Many overlapping items (>70%)

Return JSON:
{
  "isDuplicate": true,
  "duplicateReceipts": [
    {
      "receiptId": "uuid",
      "similarity": 0.95,
      "reason": "Same Starbucks store on same date with 95% item overlap",
      "confidence": 0.98
    }
  ]
}`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.1,
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
}
```

#### Anomaly Detection

```typescript
// lib/llm/anomaly-detection.ts

interface AnomalyAlert {
  type: 'price_spike' | 'unusual_time' | 'unusual_location' | 'pattern_break';
  severity: 'low' | 'medium' | 'high';
  message: string;
  comparison: string;
  savingsTip?: string;
}

async function detectAnomalies(
  receipt: Receipt,
  userHistory: ExpenseHistory
): Promise<AnomalyAlert[]> {
  const prompt = `Analyze this expense for anomalies compared to user's history.

Current expense:
- Store: ${receipt.store_name}
- Category: ${receipt.category}
- Amount: $${receipt.total}
- Date: ${receipt.purchase_date}

User's average for this category: $${userHistory.avgCategorySpend}
User's average for this store: $${userHistory.avgStoreSpend}
Typical amount for this item: $${userHistory.typicalAmount}

Flag anomalies:
1. Price spike (>50% above average)
2. Unusual time (3AM-5AM purchases)
3. Location mismatch
4. Pattern break (usually splits receipts)

Return JSON:
{
  "anomalies": [
    {
      "type": "price_spike",
      "severity": "high",
      "message": "This purchase is 65% higher than your average",
      "comparison": "Your average for Dining is $45, this is $75",
      "savingsTip": "Check if you were charged for extras you didn't want"
    }
  ]
}`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
}
```

#### Natural Language Query Interface

```typescript
// lib/llm/natural-query.ts

interface QueryResult {
  answer: string;
  data?: {
    total?: number;
    breakdown?: { category: string; amount: number }[];
    receipts?: { date: string; amount: number }[];
  };
  confidence: number;
}

async function processNaturalQuery(
  query: string,
  userId: string
): Promise<QueryResult> {
  const context = await getUserContext(userId);

  const prompt = `You are a personal expense assistant. Answer the user's question about their expenses.

User query: "${query}"

User context:
- Average monthly spend: $${context.avgMonthlySpend}
- Top categories: ${JSON.stringify(context.topCategories)}
- Recent transactions: ${JSON.stringify(context.recentTransactions.slice(0, 10))}

Return JSON:
{
  "answer": "You spent $156.78 on coffee this month, which is 12% of your total spending.",
  "data": {
    "total": 156.78,
    "breakdown": [
      { "category": "Dining", "amount": 156.78 }
    ]
  },
  "confidence": 0.95
}`;

  const response = await groq.chat.completions.create({
    model: 'meta-llama/llama-4-maverick-17b-128e-instruct',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
}
```

#### Unified LLM Service

```typescript
// lib/llm/orchestrator.ts

class LLMServiceOrchestrator {
  async processReceipt(
    imageBuffer: Buffer,
    options: ProcessOptions = {}
  ): Promise<LLMProcessingResult> {
    const {
      skipQualityCheck = false,
      skipDuplicates = false,
      skipAnomalyDetection = false
    } = options;

    const result: LLMProcessingResult = {
      receipt: null,
      quality: null,
      duplicates: [],
      anomalies: [],
      categories: []
    };

    if (!skipQualityCheck) {
      result.quality = await this.assessQuality(imageBuffer);
      if (result.quality.needsRetake) {
        return result;
      }
    }

    result.receipt = await this.extractReceiptData(imageBuffer);

    if (!skipDuplicates) {
      result.duplicates = await this.findDuplicates(result.receipt);
    }

    result.anomalies = await this.detectAnomalies(result.receipt);

    result.categories = await this.predictCategories(result.receipt.items);

    return result;
  }
}

export const llmOrchestrator = new LLMServiceOrchestrator();
```

### Caching Infrastructure

We use a layered caching strategy to minimize LLM costs and reduce latency.

#### LLM Prediction Cache

```typescript
// lib/cache/llm-cache.ts

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const inflight: Record<string, Promise<any>> = {};

async function predictCategory(
  product: string,
  context: ReceiptContext
): Promise<CategoryPrediction> {
  const cacheKey = `cat:${createHash('md5')
    .update(product + context.storeType)
    .digest('hex')}`;

  try {
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch (err) {
    console.warn('Cache read failed:', err);
  }

  if (inflight[cacheKey]) {
    return inflight[cacheKey];
  }

  inflight[cacheKey] = (async () => {
    try {
      const prediction = await groq.chat.completions.create({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [{ role: 'user', content: buildCategoryPrompt(product, context) }],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(prediction.choices[0].message.content);

      await redis.setex(cacheKey, 86400, JSON.stringify(result));
      return result;
    } finally {
      delete inflight[cacheKey];
    }
  })();

  return inflight[cacheKey];
}
```

#### Search Debounce Utility

```typescript
// lib/utils/debounce.ts

function debounce<T extends (...args: any[]) => ReturnType<T>>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function createSearchDebounce() {
  return debounce((query: string, type: SearchType) => {
    executeSearch(query, type);
  }, 300);
}
```

#### Cache Configuration

| Feature | Cache Strategy | TTL | Inflight Protection |
|---------|----------------|-----|---------------------|
| Category prediction | Redis + memory | 24h | Yes |
| Duplicate detection | Memory (session) | N/A | Yes |
| Product search | Redis | 10min | No |
| User dashboard | Redis | 5min | No |
| Store classification | Redis | 7 days | Yes |

---

## Feature Specifications

### Dashboard Features

#### Summary Cards

| Card | Icon | Data |
|------|------|------|
| Total Spent | 📊 | Sum of all receipts in period |
| Average per Receipt | 📈 | Total / Receipt count |
| Top Category | 🏆 | Category with highest spend |
| Price Changes | 🔔 | Number of price alerts |

#### Charts

| Chart | Type | Data Source |
|-------|------|-------------|
| Daily Spending | Bar/Line | Daily totals |
| Category Breakdown | Pie/Donut | Category sums |
| Store Distribution | Treemap | Store totals |
| Price Trends | Line | Price history |
| Monthly Comparison | Bar | Month over month |

### Receipt Scanner Features

#### Camera Interface

```typescript
interface CameraConfig {
  facingMode: 'user' | 'environment';
  width: number;
  height: number;
  aspectRatio: number;
  flash: 'on' | 'off' | 'auto';
  autofocus: boolean;
}

const defaultCameraConfig: CameraConfig = {
  facingMode: 'environment', // Rear camera preferred
  width: 1920,
  height: 1080,
  aspectRatio: 4/3,
  flash: 'auto',
  autofocus: true
};
```

#### Scanning States

| State | Description | User Action |
|-------|-------------|-------------|
| idle | Ready to scan | Press capture button |
| capturing | Photo taken, processing | Show spinner |
| preview | Show captured image | Confirm or retake |
| ocr_processing | Extracting data | Show progress |
| review | Show parsed data | Edit or save |
| uploading | Saving to database | Show progress |
| success | Saved successfully | View receipt |
| error | Something failed | Retry or manual entry |

### Product Management Features

#### Product List

| Feature | Description |
|---------|-------------|
| Search | Real-time fuzzy search |
| Filter | By category, store, date range |
| Sort | By name, price, last purchase |
| Group | By category or store |
| Export | CSV, PDF |

#### Price History

| Feature | Description |
|---------|-------------|
| Timeline | Visual price trend |
| Statistics | Min, max, average price |
| Comparisons | Store comparison |
| Alerts | Price drop notifications |

### Search & Filter System

#### Search Capabilities

| Type | Example |
|------|---------|
| Full-text | "Walmart milk 2024" |
| Product | "organic eggs" |
| Store | "Target" |
| Date range | "Jan 2024" |
| Price range | "$10-$50" |
| Category | "Groceries" |
| Receipt number | "RX-12345" |

#### Filter Operators

| Operator | Example | Description |
|----------|---------|-------------|
| = | store=Walmart | Exact match |
| != | store!=Target | Not equal |
| > | amount>50 | Greater than |
| < | amount<20 | Less than |
| >= | amount>=10 | Greater or equal |
| <= | amount<=100 | Less or equal |
| contains | name~milk | Contains substring |
| in | category in [Groceries, Dining] | Match any |
| between | amount between 10 and 50 | Range |

---

## Security & Compliance

### Authentication Security

| Measure | Implementation |
|---------|----------------|
| Password hashing | bcrypt (cost factor 12) |
| Session management | JWT with refresh tokens |
| OAuth security | PKCE flow for all providers |
| Rate limiting | 5 attempts per minute |
| Account lockout | 15 minutes after 5 failures |
| 2FA | Optional via authenticator app |

### Data Protection

| Measure | Implementation |
|---------|----------------|
| Data encryption | TLS in transit, AES-256 at rest |
| PII protection | Email hashing, phone masking |
| Image privacy | Signed URLs with expiration |
| Access control | Row Level Security (RLS) |
| Audit logging | All data access logged |

### Privacy Compliance

| Requirement | Implementation |
|-------------|----------------|
| GDPR | EU data residency option |
| CCPA | California privacy controls |
| Data export | User can download all data |
| Data deletion | Full account wipe option |
| Consent | Explicit for data processing |
| Transparency | Clear privacy policy |

### API Security

| Measure | Implementation |
|---------|----------------|
| Rate limiting | 100 requests/minute |
| Input validation | Zod schemas for all inputs |
| SQL injection | Parameterized queries |
| XSS protection | Content Security Policy |
| CORS | Strict origin whitelist |
| API versioning | URL-based versioning |

---

## Performance Requirements

### Response Time Targets

| Operation | Target | Maximum |
|-----------|--------|---------|
| Page load (Lighthouse) | < 2s | 3s |
| API response (simple) | < 100ms | 200ms |
| API response (complex) | < 500ms | 1s |
| OCR processing (simple) | < 3s | 5s |
| OCR processing (complex) | < 10s | 15s |
| Image upload | < 2s | 5s |
| Search results | < 200ms | 500ms |

### Database Performance

| Operation | Target | Maximum |
|-----------|--------|---------|
| Simple query | < 10ms | 50ms |
| Complex query | < 100ms | 500ms |
| Bulk insert (100 rows) | < 500ms | 1s |
| Index rebuild | < 10s | 30s |

### Uptime Targets

| Metric | Target |
|--------|--------|
| Availability | 99.9% |
| Planned maintenance | < 4h/month |
| Unplanned downtime | < 43min/month |

### Mobile Performance

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 3.5s |
| Cumulative Layout Shift | < 0.1 |
| First Input Delay | < 100ms |
| PWA Lighthouse score | > 85 |

---

## Deployment

### Vercel Configuration

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1", "sfo1", "lhr1"],
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase_url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase_anon_key",
    "NEXT_PUBLIC_APP_URL": "@app_url"
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

### Supabase Setup

```sql
-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipt_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can only access own data"
  ON users FOR ALL
  USING (auth.uid() = id);

CREATE POLICY "Users can only access own receipts"
  ON receipts FOR ALL
  USING (auth.uid() = user_id);
-- Similar policies for other tables
```

### Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Groq Vision OCR
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token

# Cloudflare R2 (Object Storage)
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=receipts
NEXT_PUBLIC_R2_BUCKET_URL=https://your-bucket.r2.dev

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Daily Expenses

# Analytics (optional)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run build
      - run: npm run build:i18n

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## Appendices

### Appendix A: Component Library (shadcn/ui)

| Component | Usage |
|-----------|-------|
| Button | Actions, forms |
| Card | Receipt display, products |
| Dialog | Confirmation, forms |
| Form | Data entry |
| Input | Search, text fields |
| Select | Dropdowns |
| Table | Receipt lists, products |
| Tabs | Navigation, categories |
| Toast | Notifications |
| Badge | Status indicators |
| Avatar | User profile |
| Dropdown Menu | Context menus |
| Sheet | Mobile navigation |
| Calendar | Date selection |
| Popover | Tooltips, quick actions |
| Progress | Loading states |
| Skeleton | Placeholder content |

### Appendix B: Required npm Packages

```json
{
  "dependencies": {
    "@hookform/resolvers": "^3.3.4",
    "@radix-ui/react-accordion": "^1.1.2",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-avatar": "^1.0.4",
    "@radix-ui/react-calendar": "^1.0.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-progress": "^1.0.3",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-tooltip": "^1.0.7",
    "@supabase/supabase-js": "^2.39.3",
    "@tanstack/react-query": "^5.17.9",
    "@tanstack/react-table": "^8.11.6",
    "@aws-sdk/client-s3": "^3.490.0",
    "@aws-sdk/s3-request-presigner": "^3.490.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "date-fns": "^3.2.0",
    "framer-motion": "^10.18.0",
    "lucide-react": "^0.309.0",
    "next": "15.0.0",
    "next-pwa": "^5.6.0",
    "react": "^18.2.0",
    "react-day-picker": "^8.10.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.49.3",
    "recharts": "^2.10.3",
    "sharp": "^0.33.1",
    "tailwind-merge": "^2.2.0",
    "groq": "^3.0.0",
    "@upstash/redis": "^1.31.0",
    "@upstash/ratelimit": "^1.0.0",
    "zod": "^3.22.4",
    "zustand": "^4.4.7"
  },
  "devDependencies": {
    "@types/node": "^20.10.6",
    "@types/react": "^18.2.46",
    "@types/react-dom": "^18.2.18",
    "autoprefixer": "^10.4.16",
    "eslint": "^8.56.0",
    "eslint-config-next": "15.0.0",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.3.3"
  }
}
```

### Appendix C: Folder Structure

```
daily-expenses/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .vscode/
│   ├── extensions.json
│   └── settings.json
├── public/
│   ├── manifest.json
│   ├── icons/
│   └── locales/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── scan/
│   │   │   ├── receipts/
│   │   │   ├── products/
│   │   │   ├── reports/
│   │   │   ├── alerts/
│   │   │   └── settings/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── receipts/
│   │   │   ├── products/
│   │   │   ├── alerts/
│   │   │   ├── reports/
│   │   │   └── dashboard/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── form.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── receipts/
│   │   ├── products/
│   │   ├── reports/
│   │   └── scanner/
│   ├── hooks/
│   │   ├── use-auth.ts
│   │   ├── use-receipts.ts
│   │   ├── use-products.ts
│   │   └── use-camera.ts
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── types.ts
│   │   ├── r2/
│   │   │   ├── client.ts
│   │   │   ├── upload.ts
│   │   │   └── signed-url.ts
│   │   ├── llm/
│   │   │   ├── orchestrator.ts
│   │   │   ├── product-intelligence.ts
│   │   │   ├── quality-assessment.ts
│   │   │   ├── duplicate-detection.ts
│   │   │   ├── anomaly-detection.ts
│   │   │   └── natural-query.ts
│   │   ├── cache/
│   │   │   ├── llm-cache.ts
│   │   │   ├── search-cache.ts
│   │   │   └── invalidator.ts
│   │   ├── utils/
│   │   │   ├── debounce.ts
│   │   │   ├── formatters.ts
│   │   │   └── validators.ts
│   │   ├── ocr/
│   │   │   ├── model-fallback.ts
│   │   │   ├── rate-limiter.ts
│   │   │   └── parser.ts
│   │   ├── validators.ts
│   │   └── constants.ts
│   ├── stores/
│   │   ├── auth-store.ts
│   │   ├── receipt-store.ts
│   │   └── ui-store.ts
│   ├── types/
│   │   ├── receipt.ts
│   │   ├── product.ts
│   │   └── user.ts
│   └── utils/
│       ├── formatters.ts
│       └── helpers.ts
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   └── seed/
├── .env.local
├── .eslintrc.json
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

### Appendix D: Error Codes

| Code | Message | Description |
|------|---------|-------------|
| AUTH_INVALID_EMAIL | Invalid email format | Email validation failed |
| AUTH_INVALID_PASSWORD | Incorrect password | Wrong password entered |
| AUTH_USER_NOT_FOUND | User not found | Account doesn't exist |
| AUTH_EMAIL_TAKEN | Email already registered | Duplicate account |
| RECEIPT_NOT_FOUND | Receipt not found | Invalid receipt ID |
| RECEIPT_PROCESSING | Receipt still processing | OCR in progress |
| RECEIPT_UPLOAD_FAILED | Upload failed | Image upload error |
| OCR_LOW_CONFIDENCE | Low confidence result | Manual review needed |
| PRODUCT_NOT_FOUND | Product not found | Invalid product ID |
| ALERT_NOT_FOUND | Alert not found | Invalid alert ID |
| RATE_LIMITED | Too many requests | Rate limit exceeded |
| NETWORK_ERROR | Network error | Connection failed |
| VALIDATION_ERROR | Invalid input | Form validation failed |
| PERMISSION_DENIED | Access denied | Insufficient permissions |

---

*Document Version: 1.0*  
*Last Updated: 2024-01*  
*Status: Draft*
