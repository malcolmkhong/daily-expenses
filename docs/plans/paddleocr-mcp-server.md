# PaddleOCR MCP Server - Design Document

## Executive Summary

A dedicated MCP (Model Context Protocol) server for receipt OCR processing using PaddleOCR. Provides structured JSON output for the Daily Expenses Tracker main application.

**Tech Stack:** FastAPI + PaddleOCR + Redis Cache + Supabase

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                   Main Application                       │
│              (Next.js Daily Expenses)                   │
│  ┌─────────────────────────────────────────────────┐  │
│  │  MCP Client                                       │  │
│  │  - Call /process-receipt                          │  │
│  │  - Call /batch-process                            │  │
│  │  - Call /health                                   │  │
│  └─────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          │ MCP Protocol (HTTP/JSON)
                          ▼
┌─────────────────────────────────────────────────────────┐
│              PaddleOCR MCP Server                        │
│              (FastAPI + Python)                         │
│  ┌─────────────────────────────────────────────────┐  │
│  │  MCP Endpoints                                    │  │
│  │  ├── POST /process-receipt                       │  │
│  │  ├── POST /batch-process                         │  │
│  │  ├── GET  /health                                │  │
│  │  └── GET  /metrics                               │  │
│  └─────────────────────────────────────────────────┘  │
│                          │                              │
│              ┌───────────┴───────────┐                 │
│              ▼                       ▼                 │
│  ┌─────────────────────┐   ┌─────────────────────┐   │
│  │  PaddleOCR Engine   │   │  Redis Cache        │   │
│  │  - Text Detection  │   │  - Prediction cache │   │
│  │  - Text Recognition│   │  - Rate limiting    │   │
│  └─────────────────────┘   └─────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Supabase (Optional)                         │
│  - Store OCR results for duplicate detection           │
│  - User preferences                                    │
└─────────────────────────────────────────────────────────┘
```

---

## MCP Endpoints

### POST /process-receipt

Process a single receipt image and return structured data.

**Request:**
```json
{
  "image_base64": "data:image/jpeg;base64,/9j/4AAQ...",
  "user_id": "uuid-string",
  "options": {
    "enhance_image": true,
    "return_raw_text": false
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "store_name": "Starbucks",
    "store_address": "123 Main St",
    "purchase_date": "2024-01-15T10:30:00Z",
    "receipt_number": "RX-12345",
    "items": [
      {
        "name": "Caffe Latte",
        "quantity": 1,
        "unit_price": 4.50,
        "total_price": 4.50
      },
      {
        "name": "Blueberry Muffin",
        "quantity": 1,
        "unit_price": 3.25,
        "total_price": 3.25
      }
    ],
    "subtotal": 7.75,
    "tax": 0.62,
    "total": 8.37,
    "currency": "USD",
    "raw_text": "...",
    "confidence": 0.94
  },
  "metadata": {
    "processing_time_ms": 1200,
    "ocr_engine": "paddleocr",
    "cached": false
  }
}
```

### POST /batch-process

Process multiple receipt images in a single request.

**Request:**
```json
{
  "images": [
    {
      "id": "receipt-1",
      "image_base64": "data:image/jpeg;base64,..."
    },
    {
      "id": "receipt-2",
      "image_base64": "data:image/jpeg;base64,..."
    }
  ],
  "user_id": "uuid-string"
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "id": "receipt-1",
      "success": true,
      "data": { ... }
    },
    {
      "id": "receipt-2",
      "success": false,
      "error": "Image too blurry"
    }
  ],
  "summary": {
    "total": 2,
    "successful": 1,
    "failed": 1
  }
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "uptime_seconds": 86400,
  "gpu_available": true,
  "queue_size": 5
}
```

---

## OCR Processing Pipeline

```
User Image (Base64)
        │
        ▼
┌─────────────────────┐
│ Image Preprocessing │
│ - Decode            │
│ - Resize (max 2MB) │
│ - Grayscale convert │
│ - Contrast enhance  │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  PaddleOCR          │
│  - Text Detection   │
│  - Text Recognition │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Data Extraction    │
│  - Store name       │
│  - Date/time       │
│  - Items list      │
│  - Prices          │
│  - Totals          │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Post-Processing    │
│  - Currency norm    │
│  - Date parse       │
│  - Validation       │
└─────────┬───────────┘
          │
          ▼
    Structured JSON
```

---

## Caching Strategy

### Redis Cache Keys

| Key Pattern | TTL | Purpose |
|-------------|-----|---------|
| `ocr:result:{hash}` | 24h | OCR result cache |
| `ocr:rate:{user_id}` | 1min | Rate limit per user |
| `ocr:queue:{user_id}` | - | Processing queue |

### Cache Flow

```
Request
   │
   ▼
Check Redis Cache
   │
   ├─→ Hit → Return cached result
   │
   └─→ Miss → Process OCR → Store in Cache → Return
```

---

## Rate Limiting

| User Tier | Requests/Minute | Requests/Day |
|-----------|-----------------|--------------|
| Free | 10 | 100 |
| Premium | 60 | 1000 |
| Enterprise | 300 | Unlimited |

---

## Deployment

### Docker Configuration

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install PaddleOCR dependencies
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

EXPOSE 8080

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
```

### requirements.txt

```
fastapi==0.115.0
uvicorn==0.34.0
paddlepaddle==3.0.0b1
paddleocr==2.9.0
redis==5.0.1
pydantic==2.10.0
python-multipart==0.0.12
httpx==0.28.0
```

### Docker Compose

```yaml
version: '3.8'

services:
  paddleocr-mcp:
    build: .
    ports:
      - "8080:8080"
    environment:
      - REDIS_URL=redis://redis:6379
      - GPU_ENABLED=true
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
    depends_on:
      - redis
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

---

## Scaling Considerations

### Horizontal Scaling

```
Load Balancer
      │
 ┌────┴────┬────────────┐
 │         │            │
 ▼         ▼            ▼
[MCP-1]  [MCP-2]    [MCP-3]
   │        │           │
   └────────┼───────────┘
            │
            ▼
       Redis Queue
            │
            ▼
    PaddleOCR Workers
```

### Performance Targets

| Metric | Target | Maximum |
|--------|--------|---------|
| Single image processing | < 2s | 5s |
| Batch (10 images) | < 15s | 30s |
| Health check | < 50ms | 100ms |
| Cache hit ratio | > 60% | - |

---

## 20K DAU Architecture

At 20,000 daily active users with 3 scans/day = **60,000 requests/day**.

### Architecture Diagram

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
                         │   Cache + Queue │
                         └─────────────────┘
```

### Infrastructure Requirements

| Component | Scale | Platform | Cost/Month |
|-----------|-------|----------|------------|
| Main App | 1 | Vercel Pro | $20 |
| MCP Servers | 3 instances | Railway | $30 |
| Redis Cache | 1 | Upstash | $10 |
| Database | 1 | Supabase Pro | $25 |
| Object Storage | - | Cloudflare R2 | $10 |
| **Total** | | | **$95/mo** |

### Railway Configuration (3 Instances)

```
Railway Account
├── MCP Service 1 (1GB RAM, 1 CPU)
├── MCP Service 2 (1GB RAM, 1 CPU)
└── MCP Service 3 (1GB RAM, 1 CPU)

Each: $10/month = $30/month total
```

### Traffic Distribution

| Time | Requests/Hour | Per Instance |
|------|---------------|-------------|
| Peak (7-9 PM) | ~5,000 | ~1,700 |
| Normal | ~2,500 | ~830 |
| Off-peak (2-5 AM) | ~500 | ~170 |

### Horizontal Scaling

```yaml
# railway.toml
[services.mcp]
name = "paddleocr-mcp"
plan = "starter"

# Scale to 3 instances via Railway CLI:
# railway up --scale 3
```

### Rate Limiting (20K DAU)

| Tier | Requests/Minute | Requests/Day |
|------|-----------------|--------------|
| Free | 60 | 1,000 |
| Premium | 300 | 10,000 |
| Enterprise | Unlimited | Unlimited |

---

## Cost Estimation (Self-Hosted)

| Resource | Cost/Month |
|----------|------------|
| GPU Server (RTX 3060) | $50-100 |
| Redis (managed) | $15-25 |
| Bandwidth | $5-10 |
| **Total** | **$70-135** |

**vs Groq API:**
- 60,000 requests/mo @ $0.001 = $60/mo
- But limited to free tier initially

---

## Security

### Authentication

MCP requests include API key in header:
```
Authorization: Bearer sk-api-key-xxx
```

### Image Validation

- Max file size: 10MB
- Allowed formats: JPEG, PNG, WebP
- Sanitize filename to prevent path traversal

### Rate Limit Headers

```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1705310400
```

---

## Monitoring

### Metrics Endpoint

```json
GET /metrics

{
  "total_requests": 15000,
  "successful_requests": 14700,
  "failed_requests": 300,
  "avg_processing_time_ms": 1450,
  "cache_hit_ratio": 0.65,
  "gpu_utilization": 0.78
}
```

### Logging

- JSON structured logs
- Log level: INFO (prod), DEBUG (dev)
- Include request_id for tracing
- Mask sensitive data (base64 images not logged)

---

## Future Enhancements

1. **GPU Acceleration** - Deploy on GPU instances for faster processing
2. **Multiple OCR Engines** - Support Tesseract, Google Vision as alternatives
3. **Auto-scaling** - Kubernetes HPA based on queue size
4. **A/B Testing** - Compare OCR engine accuracy
5. **Fine-tuning** - Train custom model on receipt data
