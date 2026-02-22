# Daily Expenses Tracker - Task List

## Project Overview

A comprehensive daily expenses tracking web application with intelligent receipt scanning, OCR data extraction, product matching, and price history analysis.

**Tech Stack:** Next.js 15 + TypeScript + Supabase + Tailwind + shadcn/ui + PWA + Native Camera API

---

## MVP Start Here

**Production Build - No Mocks - Only .env Variables for Credentials**

### Week 1: Foundation

- [x] F-001: Setup Next.js 15 with TypeScript + App Router
- [x] F-002: Configure Tailwind CSS 4.x + shadcn/ui
- [x] F-004: Setup ESLint + Prettier
- [x] F-005: Configure path aliases (@/)
- [x] F-006: Create .env.example template

### Week 2: Authentication

- [x] AUTH-001: Supabase Auth setup (Email/password + OAuth)
- [x] AUTH-002: Auth UI pages (Login, Signup, Reset password)
- [x] SUB-001: Define subscription tiers (Free, Pro, Premium, Business)

### Week 3: Receipt Scanner

- [x] SCAN-001: Native Camera API integration (no libraries)
- [x] SCAN-002: Image upload to Cloudflare R2
- [x] SCAN-003: Groq OCR integration (Llama 4 Scout)
- [x] SCAN-004: Receipt review UI (edit extracted data)
- [x] SCAN-005: Save receipt + items to database

### Week 4: Dashboard + Core Features

- [x] DASH-001: Dashboard layout (responsive)
- [x] DASH-002: Summary cards (total, count, average)
- [x] DASH-003: Recent receipts list
- [x] CAT-001: Categories table + default categories
- [x] CAT-002: Category assignment UI
- [x] PROD-001: Product CRUD API
- [x] PWA-001: Service Worker configuration

### Week 5: Product List + Polish

- [x] PROD-002: Product list UI with search
- [x] SCAN-006: Scan history page
- [x] PWA-002: Push notification setup

## MVP Priority (0-500 users)

### Core MVP (Build First)

- [x] F-001: Setup Next.js project - Next.js 15 + TypeScript + App Router
- [x] F-002: Configure Tailwind CSS - Custom design tokens
- [x] F-003: Install shadcn/ui - Button, Card, Dialog, Input
- [x] F-006: Environment variables - .env.example template
- [x] AUTH-001: Supabase Auth setup - Email/password + OAuth
- [x] AUTH-002: Auth UI pages - Login, Signup, Reset password
- [x] SUB-001: Define subscription tiers - Free, Pro, Premium, Business
- [x] SUB-002: Create Stripe account - Setup Stripe dashboard and API keys (code done, needs manual dashboard setup)
- [x] SUB-003: Implement Stripe Checkout - Payment flow for subscription
- [x] SUB-004: Create subscription UI - Pricing page, plan display
- [x] SCAN-001: Native Camera API - HTML5 getUserMedia, full-screen overlay
- [x] SCAN-002: Image upload to R2 - Upload receipt images
- [x] SCAN-003: Groq OCR integration - Llama 4 Scout (10K req/day free)
- [x] SCAN-004: Receipt review UI - Edit extracted data
- [x] SCAN-005: Save receipt + items - Insert to database
- [x] PROD-001: Product CRUD API - Basic product management
- [x] PROD-002: Product list UI - List with basic search
- [x] CAT-001: Categories table + API - Default categories
- [x] CAT-002: Category assignment - Assign categories to items
- [x] DASH-001: Dashboard layout - Responsive grid
- [x] DASH-002: Summary cards - Total spent, count, average
- [x] DASH-003: Recent receipts - Latest receipts list

### Defer (Post-MVP)

**Phase 2 (10+ users):**
- [ ] MATCH-001~006: Product matching
- [ ] CHART-001~006: Charts
- [ ] REP-001~006: Reports

**Phase 3 (100+ users):**
- [ ] PRICE-001~006: Price tracking
- [ ] ALERT-001~005: Price alerts
- [ ] PERF-001~007: Performance optimization

**Phase 4 (500+ users):**
- [ ] LLM-001~012: LLM smart features

**Phase 5 (1000+ users):**
- [ ] EXP-001~004: Export features (PDF/CSV)

**Any time:**
- [ ] PWA-005: Push notifications
- [ ] PWA-006: Splash screen

---

### Cost by Growth Stage

- [ ] MVP: 0-500 DAU, ~$5/mo - Free tier
- [ ] PMF: 500 DAU, ~$25/mo - Vercel Pro
- [ ] Growth: 1,000 DAU, ~$50/mo - Supabase Pro
- [ ] Scale: 10,000 DAU, ~$85/mo - MCP (×2)
- [ ] Enterprise: 20,000 DAU, ~$100/mo - MCP (×3) + Redis

**Break-even:** ~50 paid users

---

## Task Categories

1. [Foundation](#1-foundation)
2. [Authentication](#2-authentication)
3. [Receipt Scanner](#3-receipt-scanner)
4. [Product Intelligence](#4-product-intelligence)
5. [Dashboard & Reports](#5-dashboard--reports)
6. [Search & Filters](#6-search--filters)
7. [UI/UX Polish](#7-uiux-polish)
8. [Quality Assurance](#8-quality-assurance)
9. [DevOps & Deployment](#9-devops--deployment)
10. [Documentation](#10-documentation)

---

## 1. Foundation

### 1.1 Project Setup

- [x] F-001: Setup Next.js project with TypeScript - Initialize Next.js 15 with App Router and TypeScript
- [x] F-002: Configure Tailwind CSS - Setup Tailwind with custom design tokens
- [x] F-003: Install shadcn/ui components - Add core components (Button, Card, Dialog, etc.)
- [x] F-004: Setup ESLint and Prettier - Configure code formatting and linting
- [x] F-005: Configure path aliases - Setup @/ imports for cleaner code
- [x] F-006: Setup environment variables template - Create .env.example with all required variables

### 1.2 PWA Configuration

- [x] PWA-002: Create manifest.json - Define app metadata, icons, theme colors
- [x] PWA-001: Configure next-pwa - Setup PWA with service worker
- [x] PWA-003: Generate app icons - Create icon set for all platforms
- [x] PWA-004: Setup offline support - Cache static assets for offline use
- [x] PWA-005: Configure push notifications - Setup notification service worker
- [x] PWA-006: Create splash screen - Design and implement native-feeling splash

### 1.3 Supabase Setup

- [x] SUP-001: Create Supabase project - Setup project at supabase.com
- [x] SUP-002: Create database schema - Run migration scripts for all tables
- [x] SUP-003: Setup Row Level Security - Configure RLS policies for all tables
- [x] SUP-004: Setup Cloudflare R2 - Create R2 bucket, configure CORS, setup signed URLs
- [ ] SUP-005: Configure auth providers - Enable Apple, Facebook, Google, Notion OAuth
- [x] SUP-006: Setup edge functions - Deploy serverless functions
- [x] SUP-007: Create database seed data - Add sample categories and products

---

## 2. Authentication

- [x] AUTH-001: Implement Supabase Auth client - Setup auth client with SSR support
- [x] AUTH-002: Create login page - Email/password login form
- [x] AUTH-003: Create signup page - Registration form with validation
- [x] AUTH-004: Implement OAuth providers - Apple, Facebook, Google, Notion buttons
- [x] AUTH-005: Create auth context - React context for auth state
- [x] AUTH-006: Setup session management - JWT refresh token handling
- [x] AUTH-007: Create password reset flow - Forgot password email flow
- [x] AUTH-008: Implement protected routes - Middleware for auth protection
- [x] AUTH-009: Create logout functionality - Clear session and redirect
- [x] AUTH-010: Add account settings - Password change, email update

---

## 2.6 User Profile

- [x] PROF-001: Create user profile table - Add full_name, avatar_url, phone, timezone, currency
- [x] PROF-002: Build profile settings page - /settings/profile route, edit name, avatar, phone, timezone, currency
- [x] PROF-003: Implement avatar upload - Upload profile picture to R2, update avatar_url
- [x] PROF-004: Create profile API endpoints - GET/PUT /api/profile, avatar upload endpoint
- [x] PROF-005: Create user menu component - Show avatar in header dropdown

---

## 2.5 Subscription & Payments

- [x] SUB-001: Define subscription tiers - Free, Pro ($4.99), Premium ($14.99), Business ($49.99)
- [x] SUB-002: Create Stripe account - Setup Stripe dashboard and API keys
- [x] SUB-003: Implement Stripe Checkout - Payment flow for subscription upgrades
- [x] SUB-004: Create subscription management UI - Pricing page, current plan display
- [x] SUB-005: Store subscription in database - Track user tier, status, expiry
- [x] SUB-006: Implement usage limits - Enforce scan limits per tier
- [x] SUB-007: Handle webhook events - Stripe webhooks for payment events
- [x] SUB-008: Create upgrade/downgrade flow - Change subscription tier
- [x] SUB-009: Implement cancellation flow - Cancel subscription with pro-rated credits
- [x] SUB-010: Add payment history - View past invoices and payments

---

## 3. Receipt Scanner

### 3.0 Image Upload

- [x] UPL-001: Create unified file input component - Single input for camera + gallery
- [x] UPL-002: Implement accept/capture attributes - image/* and environment capture
- [x] UPL-003: Build mobile-optimized upload UI - Primary: Take Photo, Secondary: Gallery
- [ ] UPL-004: Implement backend MIME validation - Allow: jpeg, jpg, png, webp, heic only
- [ ] UPL-005: Create image conversion pipeline - Convert to JPEG or WebP
- [ ] UPL-006: Implement image resizing - Max width 1600px, maintain aspect ratio
- [ ] UPL-007: Add compression (75-85%) - Optimize file size for OCR
- [ ] UPL-008: Implement EXIF stripping - Privacy + size optimization
- [ ] UPL-009: Create upload progress indicator - Show upload progress
- [ ] UPL-010: Add upload error handling - Graceful error messages
- [ ] UPL-011: Implement file size limits - Max 10MB per image
- [ ] UPL-012: Add HEIC format support - iPhone image conversion
- [x] UPL-013: Implement R2 upload client - AWS SDK S3 client for Cloudflare R2
- [x] UPL-014: Create signed URL generator - Generate temporary access URLs (15 min expiry)
- [ ] UPL-015: Implement R2 CORS configuration - Configure CORS for browser uploads
- [ ] UPL-016: Add R2 lifecycle rules - Auto-delete images after 90 days

### 3.1 Camera Interface

- [x] CAM-001: Build camera capture UI - React-webcam integration
- [x] CAM-002: Implement camera controls - Flash, focus, switch camera (basic)
- [x] CAM-003: Create capture button - Large, accessible capture button
- [x] CAM-004: Add image preview - Show captured image with options
- [x] CAM-005: Implement gallery import - Allow selecting existing images
- [ ] CAM-006: Add image enhancement UI - Preview with brightness/contrast

### 3.2 OCR Integration

- [x] OCR-001: Implement Groq OCR API - Llama 4 Scout for receipt parsing (10K req/day free)
- [x] OCR-002: Create OCR API client - Unified OCR service with fallback
- [x] OCR-004: Handle OCR errors - Graceful error handling with user feedback

### 3.3 Receipt Parsing

- [x] PARSE-001: Create receipt parser - Extract store name, date, totals

### 3.4 Receipt Management

- [x] **REC-001:** Pre-save receipt review UI (editable parsed data)
- [x] **REC-002:** Bulk import basic functionality (Waitlisted for Phase 3)
- [x] **REC-003:** Receipt detail view (with line items)
- [x] **REC-004:** Edit existing receipts
- [x] **REC-005:** Receipt-Product linkage (DB structure present, UI basic)
- [x] **REC-006:** Implement soft delete (with confirmation)
- [x] **REC-007:** Duplicate receipt detection (based on date, total, store) receipts
- [x] **REC-008:** Implement receipt filtering - Filter by date, store, amount
- [x] **REC-009**: Implement Category Override UI in ReceiptForm (Line items).
- [x] **REC-010**: Provide logic to resolve final category (Override falls back to Product Default).

---

## 4. Product Intelligence

### 4.1 Product Management

- [x] PROD-001: Implement Backend Improvements `src/app/api/products/route.ts`
    - Use Zod schemas for validation
    - Implement soft-deletions to prevent data corruption
- [x] PROD-002: Create modular `ProductsTable` component `src/components/products/products-table.tsx`
    - Implement pagination
- [x] PROD-003: Create modular `ProductForm` component `src/components/products/product-form.tsx`
    - Implement Client-Side Zod validation (matching backend rules)
    - Add Category Selection dropdown
- [x] PROD-004: Create Product Detail View `src/app/products/[id]/page.tsx`
    - Build UI to show historical data/usage count
    - Implement GET endpoint `/api/products/[id]`
- [x] PROD-005: Update `ProductsPage` to integrate new components `src/app/products/page.tsx`
    - Integrate Table and Form
    - Make the page responsive and clean
- [x] PROD-006: Bulk Actions
    - Implement backend API for bulk updates (e.g., delete)
    - Implement multi-select UI in the tablegorize APIs

### 4.2 Product Matching (Phase 2)

- [x] MATCH-001: Create normalization function - Standardize product names (implemented in `matching.ts`)
- [x] MATCH-002: Implement fuzzy matching - Use PostgreSQL `fuzzystrmatch` (Levenshtein) extension
- [x] MATCH-003: Build matching UI - Show matches for manual selection in Receipt Review
- [x] MATCH-004: Create product linking - Finalize linking UI to DB via receipt save
- [x] MATCH-005: Add match confidence display - Show how confident the match is in the UI
- [x] MATCH-006: Implement auto-categorization - Guess category from name

### 4.3 Price Tracking (Phase 3)

- [ ] PRICE-001: Create price history table - Track all price changes
- [ ] PRICE-002: Build price tracking API - CRUD for price records
- [ ] PRICE-003: Implement price charts - Visual price trends
- [ ] PRICE-004: Add store comparison - Compare prices across stores
- [ ] PRICE-005: Calculate price statistics - Min, max, average, median
- [ ] PRICE-006: Create price per unit - Normalize by quantity/unit

### 4.4 Price Alerts (Phase 3)

- [ ] ALERT-001: Create alert system - Alert creation and management
- [ ] ALERT-002: Build alert types - Price drop, threshold, any change
- [ ] ALERT-003: Implement alert triggers - Check prices and notify
- [ ] ALERT-004: Create notification UI - Toast and in-app notifications
- [ ] ALERT-005: Add alert dashboard - View all active alerts
- [ ] ALERT-006: Implement email alerts - Email notifications option

### 4.5 LLM-Powered Intelligence (Phase 3+)

- [ ] LLM-001: Create LLM orchestrator - Unified service for all LLM features
- [x] LLM-002: Implement smart product creation - Auto-predict category on new product
  - [x] Implement `smartCreateProduct` using Groq strictly parsing standard categories.
  - [x] Automatically insert into `products` table with `llm_category_confidence`.
- [x] LLM-003: Build receipt quality assessment - Detect blurry/poor receipt images
- [ ] LLM-004: Create duplicate detection - Find near-duplicate receipts
- [ ] LLM-005: Implement anomaly detection - Flag unusual expenses
- [ ] LLM-006: Build natural language query - "How much did I spend on coffee?"
- [ ] LLM-007: Add subscription detection - Identify recurring charges
- [ ] LLM-008: Create spending insights - AI-generated expense summaries
- [ ] LLM-009: Implement multi-receipt splitting - Detect and split combined receipts
- [ ] LLM-010: Add store classification - Auto-classify merchant types
- [ ] LLM-011: Write LLM unit tests - Test all LLM features
- [ ] LLM-012: Add LLM caching layer - Cache predictions to reduce costs

### 4.6 Performance Optimization (Ongoing)

- [x] PERF-001: Create debounce utility - Generic debounce function for search (in use-products)
- [x] PERF-002: Add search debounce hooks - Debounced search for products (300ms)
- [ ] PERF-003: Implement inflight deduplication - Prevent duplicate LLM calls per key
- [ ] PERF-004: Add Redis cache service - Centralized cache management
- [ ] PERF-005: Implement cache fallback - Graceful degradation when cache fails
- [ ] PERF-006: Add response caching - Cache API responses for read-heavy endpoints
- [ ] PERF-007: Create cache invalidation - Smart cache clearing on data updates

---

## 5. Dashboard & Reports

### 5.1 Dashboard

- [ ] DASH-001: Build dashboard layout - Responsive grid layout
- [ ] DASH-002: Create summary cards - Total spent, average, top category
- [ ] DASH-003: Implement expense charts - Recharts integration
- [ ] DASH-004: Add recent receipts - Latest receipts preview
- [ ] DASH-005: Create quick actions - Scan, search, filter buttons
- [ ] DASH-006: Build date range picker - Filter dashboard by period
- [ ] DASH-007: Add period comparison - Compare to previous period
- [ ] DASH-008: Build natural language query UI - Chat-like interface for expense queries

### 5.2 Charts & Visualization

- [ ] CHART-001: Create daily spending chart - Bar/line chart for daily totals
- [ ] CHART-002: Build category pie chart - Donut chart for category breakdown
- [ ] CHART-003: Implement store distribution - Treemap or bar chart
- [ ] CHART-004: Create price trend lines - Product price over time
- [ ] CHART-005: Add monthly comparison - Side-by-side monthly bars
- [ ] CHART-006: Build heatmap calendar - Calendar view of spending

### 5.3 Reports

- [ ] REP-001: Create report builder - Customizable report options
- [ ] REP-002: Build daily reports - Day-by-day breakdown
- [ ] REP-003: Build monthly reports - Monthly summaries
- [ ] REP-004: Build yearly reports - Annual overviews
- [ ] REP-005: Implement custom date range - User-defined periods
- [ ] REP-006: Add report templates - Pre-built report configurations

### 5.4 Export

- [ ] EXP-001: Implement CSV export - Export data to CSV
- [ ] EXP-002: Implement PDF export - Generate PDF reports
- [ ] EXP-003: Create Excel export - Export to XLSX format
- [ ] EXP-004: Add export scheduling - Auto-generate recurring reports

---

## 6. Search & Filters

- [ ] SRCH-001: Build unified search - Search across all data types
- [ ] SRCH-002: Implement product search - Full-text product search
- [ ] SRCH-003: Implement receipt search - Search receipts
- [ ] SRCH-004: Create store search - Search by store name
- [ ] SRCH-005: Build date range filter - Date picker for filtering
- [ ] SRCH-006: Add price range filter - Min/max price sliders
- [ ] SRCH-007: Implement category filter - Category dropdown
- [ ] SRCH-008: Create saved filters - Save frequently used filters
- [ ] SRCH-009: Add search suggestions - Autocomplete search

---

## 7. UI/UX Polish

### 7.1 Theming

- [ ] THEME-001: Implement dark mode - Full dark theme support
- [ ] THEME-002: Add light mode - Clean light theme
- [ ] THEME-003: Create system preference detection - Auto-detect OS theme
- [ ] THEME-004: Add theme toggle - Manual theme switcher
- [ ] THEME-005: Customize color palette - Brand colors configuration

### 7.2 Navigation

- [ ] NAV-001: Create sidebar navigation - Desktop navigation
- [ ] NAV-002: Implement bottom bar - Mobile bottom navigation
- [ ] NAV-003: Add breadcrumb navigation - Hierarchical navigation
- [ ] NAV-004: Create responsive menu - Mobile hamburger menu
- [ ] NAV-005: Implement deep linking - Direct URL access to views

### 7.3 Loading States

- [ ] LOAD-001: Add skeleton screens - Placeholder loading UI
- [ ] LOAD-002: Create loading spinners - Loading indicators
- [ ] LOAD-003: Implement progressive loading - Lazy load content
- [ ] LOAD-004: Add pull-to-refresh - Mobile pull refresh

### 7.4 Feedback

- [ ] FB-001: Implement toast system - Success/error notifications
- [ ] FB-002: Create confirmation dialogs - Destructive action confirmations
- [ ] FB-003: Add inline validation - Real-time form feedback
- [ ] FB-004: Implement progress feedback - Upload progress indicators

### 7.5 Animations

- [ ] ANIM-001: Add page transitions - Smooth page changes
- [ ] ANIM-002: Create micro-interactions - Button hover, tap effects
- [ ] ANIM-003: Implement list animations - Reorder, delete animations
- [ ] ANIM-004: Add chart animations - Animated data visualization

---

## 8. Quality Assurance

### 8.1 Testing

- [ ] TEST-001: Setup Jest/Vitest - Configure testing framework
- [ ] TEST-002: Write OCR unit tests - Test accuracy on sample receipts
- [ ] TEST-003: Write parser unit tests - Test data extraction
- [ ] TEST-004: Write price algorithm tests - Test price comparison logic
- [ ] TEST-005: Write API tests - Test all endpoints
- [ ] TEST-006: Create component tests - Test React components
- [ ] TEST-007: Write E2E tests - Critical user flows
- [ ] TEST-008: Add visual regression tests - Screenshot comparison

### 8.2 Error Handling

- [ ] ERR-001: Implement error boundaries - React error boundaries
- [ ] ERR-002: Create error pages - 404, 500 pages
- [ ] ERR-003: Add retry logic - Automatic retry for failed requests
- [ ] ERR-004: Implement image quality check - Warn on blurry images
- [ ] ERR-005: Add OCR failure handling - Fallback for unreadable receipts
- [ ] ERR-006: Create graceful degradation - Offline functionality

### 8.3 Validation

- [ ] VAL-001: Setup Zod schemas - Schema for all inputs
- [ ] VAL-002: Add form validation - Client-side validation
- [ ] VAL-003: Implement server validation - API input validation
- [ ] VAL-004: Create data sanitization - Prevent XSS, injection

### 8.4 Accessibility

- [ ] A11Y-001: Add ARIA labels - Accessibility attributes
- [ ] A11Y-002: Ensure keyboard navigation - Full keyboard support
- [ ] A11Y-003: Add screen reader support - Alt text, announcements
- [ ] A11Y-004: Verify color contrast - WCAG AA compliance
- [ ] A11Y-005: Add focus management - Visible focus indicators

---

## 9. DevOps & Deployment

### 9.1 CI/CD

- [ ] CI-001: Setup GitHub Actions - CI workflow configuration
- [ ] CI-002: Configure build pipeline - Build on every push
- [ ] CI-003: Add linting step - ESLint validation
- [ ] CI-004: Add type checking - TypeScript strict mode
- [ ] CI-005: Implement test automation - Run tests in CI
- [ ] CI-006: Add security scanning - Dependency vulnerability scan
- [ ] CI-007: Configure auto-deploy - Vercel auto-deployment

### 9.2 Environment Management

- [ ] ENV-001: Setup development env - Local development setup
- [ ] ENV-002: Setup staging env - Pre-production environment
- [ ] ENV-003: Setup production env - Production configuration
- [ ] ENV-004: Configure secrets - Secure environment variables
- [ ] ENV-005: Add feature flags - Feature toggle system

### 9.3 Monitoring

- [ ] MON-001: Setup error tracking - Sentry or similar
- [ ] MON-002: Add analytics - Usage analytics
- [ ] MON-003: Implement logging - Structured logging
- [ ] MON-004: Create health checks - System status monitoring

### 9.4 Performance

- [ ] PERF-001: Optimize bundle size - Code splitting, lazy loading
- [ ] PERF-002: Add image optimization - Next.js Image component
- [ ] PERF-003: Implement caching - React Query caching
- [ ] PERF-004: Database optimization - Query optimization, indexes
- [ ] PERF-005: Lighthouse optimization - Target 90+ scores

---

## 10. Documentation

- [ ] DOC-001: Create README - Project overview and setup
- [ ] DOC-002: Write API documentation - All API endpoints
- [ ] DOC-003: Create user manual - End-user guide
- [ ] DOC-004: Document database schema - Table and field docs
- [ ] DOC-005: Add code comments - Self-documenting code
- [ ] DOC-006: Create deployment guide - Deployment instructions
- [ ] DOC-007: Write contributing guide - For open source
- [ ] DOC-008: Create video tutorials - Walkthrough videos

---

## Task Dependencies

### Critical Path

```
Foundation → Auth → Receipt Scanner → Product Intelligence → Dashboard → Reports
              ↓
        Database Setup
              ↓
        Storage
```

### Parallel Development Paths

- [ ] Foundation: Database Setup, Auth UI, PWA
- [ ] Receipt Scanner: Storage, Product Matching
- [ ] Dashboard: Reports, Charts, Export
- [ ] UI/UX Polish: Testing, Documentation

---

## Progress Tracking

### Current Phase: MVP Foundation - Week 4 Complete

**Week 1: Foundation + Auth**

- [x] F-001: Setup Next.js project with TypeScript
- [x] F-002: Configure Tailwind CSS
- [x] F-003: Install shadcn/ui components (Button, Card, Input, Dialog, Toast)
- [x] F-006: Setup environment variables template
- [x] AUTH-001: Supabase Auth setup
- [x] AUTH-002: Auth UI (Login, Signup pages)

**Week 2: Subscription Tiers**

- [x] SUB-001: Define subscription tiers (Free, Pro, Premium, Business)

**Week 3: Receipt Scanner MVP**

- [x] SCAN-001: Camera capture UI
- [x] SCAN-002: Image upload to R2
- [x] SCAN-003: Groq OCR integration (basic)
- [x] SCAN-004: Receipt review UI
- [x] SCAN-005: Save receipt + items

**Week 4: Dashboard MVP**

- [x] CAT-001: Categories table + default categories
- [x] CAT-002: Category assignment UI
- [x] DASH-001: Dashboard layout
- [x] DASH-002: Summary cards (Total, Count, Average)
- [x] DASH-003: Recent receipts list

### Post-MVP Roadmap

- [ ] Phase 2: Product matching, Charts - Trigger: 10+ users
- [ ] Phase 3: Price tracking, Alerts - Trigger: 100+ users
- [ ] Phase 4: LLM smart features (duplicate, anomaly, query) - Trigger: 500+ users
- [ ] Phase 5: Export (PDF/CSV) - Trigger: 1000+ users

### Next Phases

1. **Phase 2**: Product Intelligence & Charts
2. **Phase 3**: Price Tracking & Alerts
3. **Phase 4**: LLM Smart Features
4. **Phase 5**: Export & Advanced Reports

---

## Definition of Done

Each task must include:

- [ ] Code implementation
- [ ] Unit tests (where applicable)
- [ ] TypeScript types
- [ ] Error handling
- [ ] Responsive design
- [ ] Accessibility compliance
- [ ] Code review passed
- [ ] Deployed to environment

---

*Last Updated: 2024-01-11*  
*Total Tasks: 105*

---

## 11. Pending / Deprioritized OCR Works

These tasks were originally planned for traditional OCR (PaddleOCR) or parsing lines, but have been deferred pending since Vision LLMs (Gemini/Groq) handle most of this out-of-the-box.

- [ ] MCP-001~004: PaddleOCR MCP Server architecture
- [ ] OCR-003: Build confidence fallback - Fallback to Groq Maverick on low confidence
- [ ] OCR-005: Deploy PaddleOCR MCP Server - FastAPI server with PaddleOCR (500+ users)
- [ ] OCR-006: Implement MCP client in Next.js - Call MCP endpoints from app
- [ ] OCR-007: Add Redis cache layer - Cache OCR results (24h TTL)
- [ ] OCR-008: Implement rate limiting - MCP rate limit per user tier
- [ ] OCR-009: Build progress indicator - Show OCR progress to user
- [ ] OCR-010: Create batch processing - Process multiple receipts
- [ ] PARSE-002: Implement store info extraction - Name, address, phone, receipt #
- [ ] PARSE-003: Build line item parser - Parse individual items and prices
- [ ] PARSE-004: Extract totals - Subtotal, tax, discount, total
- [ ] PARSE-005: Detect currency - Auto-detect currency from receipt
- [ ] PARSE-006: Calculate confidence scores - Score extraction accuracy
- [ ] PARSE-007: Create validation rules - Verify extracted data format
