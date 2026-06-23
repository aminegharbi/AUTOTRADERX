# AutoTradeX Dubai — AI-Powered Automotive Trading Platform
## Complete Production Blueprint

> Version 1.0 | Dubai Free Zone | Target: 1M vehicles · 50K dealers

---

## 1. SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  Web (Next.js)  │  Mobile PWA  │  Admin Panel  │  Public API   │
└──────────────────────────────┬──────────────────────────────────┘
                               │
              ┌────────────────┴────────────────┐
              │          EDGE LAYER              │
              │  CloudFront CDN  │  Kong Gateway │
              │  WAF · DDoS      │  Rate Limit   │
              └────────────────┬─────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────┐
│                    MICROSERVICES (NestJS · EKS)                  │
│  Auth  │  Dealer  │  Inventory  │  Search  │  Pricing  │  CRM  │
│  Notif │  Analytics │  Payment  │  Media   │  Promo    │  Admin │
└─────────────────────────────────────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────┐
│                       AI PIPELINE                                │
│  Vision OCR  │  VIN Decoder  │  Price Predictor  │  ContentGen │
│  (OpenAI)    │  (NHTSA+AI)   │  (Custom ML)      │  (GPT-4o)  │
└─────────────────────────────────────────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            │      EVENT BUS (SQS/SNS + Redis)     │
            └──────────────────┬──────────────────┘
                               │
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
│  PostgreSQL (RDS)  │  Elasticsearch  │  Redis  │  AWS S3       │
│  Primary DB        │  Search Engine  │  Cache  │  Media Store  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. DATABASE SCHEMA (PostgreSQL)

```sql
-- ─────────────────────────────────────────────
-- EXTENSIONS
-- ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ─────────────────────────────────────────────
-- USERS & AUTH
-- ─────────────────────────────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  phone         VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(30) NOT NULL DEFAULT 'dealer',  -- super_admin|manager|dealer|staff|buyer
  lang          VARCHAR(10) DEFAULT 'en',
  is_active     BOOLEAN DEFAULT true,
  mfa_secret    VARCHAR(100),
  mfa_enabled   BOOLEAN DEFAULT false,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE oauth_accounts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider    VARCHAR(30) NOT NULL,  -- google|apple|linkedin
  provider_id VARCHAR(255) NOT NULL,
  UNIQUE (provider, provider_id)
);

CREATE TABLE refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  device_info JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- DEALERS
-- ─────────────────────────────────────────────
CREATE TABLE dealers (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID UNIQUE NOT NULL REFERENCES users(id),
  company_name        VARCHAR(255) NOT NULL,
  trade_license       VARCHAR(100),
  trade_license_exp   DATE,
  free_zone           VARCHAR(100),
  description         TEXT,
  logo_url            VARCHAR(500),
  banner_url          VARCHAR(500),
  whatsapp            VARCHAR(30),
  phone               VARCHAR(30),
  email               VARCHAR(255),
  website             VARCHAR(500),
  address             TEXT,
  lat                 DECIMAL(10,8),
  lng                 DECIMAL(11,8),
  languages           VARCHAR(10)[] DEFAULT '{en}',
  export_destinations VARCHAR(3)[],    -- ISO country codes
  specialties         VARCHAR(50)[],
  is_verified         BOOLEAN DEFAULT false,
  is_featured         BOOLEAN DEFAULT false,
  verification_date   DATE,
  rating              DECIMAL(3,2) DEFAULT 0,
  review_count        INT DEFAULT 0,
  subscription_tier   VARCHAR(30) DEFAULT 'basic',  -- basic|pro|enterprise
  subscription_exp    TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE dealer_certifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id   UUID NOT NULL REFERENCES dealers(id) ON DELETE CASCADE,
  name        VARCHAR(255) NOT NULL,
  issuer      VARCHAR(255),
  issued_date DATE,
  expiry_date DATE,
  doc_url     VARCHAR(500)
);

CREATE TABLE dealer_reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id   UUID NOT NULL REFERENCES dealers(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES users(id),
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       VARCHAR(255),
  body        TEXT,
  is_verified_purchase BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- VEHICLES
-- ─────────────────────────────────────────────
CREATE TABLE vehicles (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id         UUID NOT NULL REFERENCES dealers(id),
  vin               VARCHAR(17) UNIQUE,
  status            VARCHAR(30) DEFAULT 'available',
  -- available|reserved|pending_payment|sold|exported|in_transit|archived

  -- Identity (AI-detected + dealer-confirmed)
  make              VARCHAR(100) NOT NULL,
  model             VARCHAR(100) NOT NULL,
  year              SMALLINT NOT NULL,
  generation        VARCHAR(50),
  trim              VARCHAR(100),
  body_type         VARCHAR(50),   -- sedan|suv|coupe|pickup|van|bus|truck

  -- Condition
  mileage_km        INT,
  condition         VARCHAR(30),   -- new|used|certified_pre_owned

  -- Technical specs (AI-extracted + dealer-confirmed)
  engine_type       VARCHAR(50),   -- 2.0L Turbo I4 etc.
  fuel_type         VARCHAR(30),   -- petrol|diesel|hybrid|electric|phev
  transmission      VARCHAR(30),   -- automatic|manual|cvt|dct
  drive_type        VARCHAR(10),   -- fwd|rwd|awd|4wd
  horsepower        SMALLINT,
  torque_nm         SMALLINT,
  cylinders         SMALLINT,
  displacement_cc   SMALLINT,
  doors             SMALLINT,
  seats             SMALLINT,

  -- Appearance
  exterior_color    VARCHAR(50),
  interior_color    VARCHAR(50),
  interior_material VARCHAR(30),   -- leather|fabric|alcantara
  wheel_size        VARCHAR(20),

  -- Pricing
  price_aed         DECIMAL(12,2) NOT NULL,
  price_negotiable  BOOLEAN DEFAULT true,
  ai_suggested_price DECIMAL(12,2),
  ai_min_price      DECIMAL(12,2),
  ai_max_price      DECIMAL(12,2),
  cost_price_aed    DECIMAL(12,2),   -- private, for margin calc

  -- Origin
  country_of_origin VARCHAR(3),     -- ISO3 country code
  import_country    VARCHAR(3),
  gcc_spec          BOOLEAN DEFAULT false,
  us_spec           BOOLEAN DEFAULT false,
  export_eligible   BOOLEAN DEFAULT true,
  customs_cleared   BOOLEAN DEFAULT false,
  port_location     VARCHAR(100),

  -- Content (AI-generated + dealer-edited)
  title             VARCHAR(255),
  description       TEXT,
  specs_json        JSONB,          -- full tech specs object
  features          TEXT[],         -- feature list
  seo_keywords      TEXT[],

  -- Media
  primary_image_url VARCHAR(500),
  image_urls        VARCHAR(500)[],
  video_url         VARCHAR(500),
  inspection_report_url VARCHAR(500),

  -- Analytics
  view_count        INT DEFAULT 0,
  inquiry_count     INT DEFAULT 0,
  favorite_count    INT DEFAULT 0,
  days_in_stock     INT DEFAULT 0,

  -- AI metadata
  ai_confidence     DECIMAL(4,3),   -- 0.000 to 1.000
  ai_processed_at   TIMESTAMPTZ,
  ai_raw_response   JSONB,

  -- Timestamps
  listed_at         TIMESTAMPTZ DEFAULT NOW(),
  reserved_at       TIMESTAMPTZ,
  sold_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_vehicles_dealer ON vehicles(dealer_id);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_make_model ON vehicles(make, model);
CREATE INDEX idx_vehicles_price ON vehicles(price_aed);
CREATE INDEX idx_vehicles_year ON vehicles(year);
CREATE INDEX idx_vehicles_listed_at ON vehicles(listed_at DESC);
CREATE INDEX idx_vehicles_search ON vehicles USING gin(to_tsvector('english', coalesce(make,'') || ' ' || coalesce(model,'') || ' ' || coalesce(trim,'')));

CREATE TABLE vehicle_price_history (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  price_aed   DECIMAL(12,2) NOT NULL,
  changed_by  UUID REFERENCES users(id),
  reason      VARCHAR(100),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE vehicle_status_history (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  old_status  VARCHAR(30),
  new_status  VARCHAR(30),
  changed_by  UUID REFERENCES users(id),
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE vehicle_images (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  url         VARCHAR(500) NOT NULL,
  thumb_url   VARCHAR(500),
  is_primary  BOOLEAN DEFAULT false,
  angle       VARCHAR(30),  -- front|rear|side_left|side_right|interior|engine|vin
  sort_order  SMALLINT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- FAVORITES & ALERTS
-- ─────────────────────────────────────────────
CREATE TABLE user_favorites (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, vehicle_id)
);

CREATE TABLE availability_alerts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  make          VARCHAR(100),
  model         VARCHAR(100),
  year_min      SMALLINT,
  year_max      SMALLINT,
  price_min_aed DECIMAL(12,2),
  price_max_aed DECIMAL(12,2),
  fuel_type     VARCHAR(30),
  channels      VARCHAR(20)[] DEFAULT '{push}',  -- push|whatsapp|email|sms
  is_active     BOOLEAN DEFAULT true,
  last_fired_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CRM
-- ─────────────────────────────────────────────
CREATE TABLE leads (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id   UUID NOT NULL REFERENCES dealers(id),
  vehicle_id  UUID REFERENCES vehicles(id),
  user_id     UUID REFERENCES users(id),

  -- Contact
  name        VARCHAR(255),
  email       VARCHAR(255),
  phone       VARCHAR(30),
  whatsapp    VARCHAR(30),
  country     VARCHAR(3),
  language    VARCHAR(10),

  -- Pipeline
  stage       VARCHAR(30) DEFAULT 'lead',
  -- lead|qualified|offer|negotiation|sale|lost

  source      VARCHAR(50),  -- website|whatsapp|phone|email|walk_in|referral
  priority    VARCHAR(10) DEFAULT 'medium',

  -- Assignment
  assigned_to UUID REFERENCES users(id),

  notes       TEXT,
  lost_reason VARCHAR(100),
  won_at      TIMESTAMPTZ,
  lost_at     TIMESTAMPTZ,

  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lead_activities (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id     UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id),
  type        VARCHAR(30) NOT NULL,  -- call|whatsapp|email|meeting|note|offer
  subject     VARCHAR(255),
  body        TEXT,
  outcome     VARCHAR(50),
  next_action VARCHAR(255),
  next_action_at TIMESTAMPTZ,
  duration_min INT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- PROMOTIONS
-- ─────────────────────────────────────────────
CREATE TABLE promotions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id       UUID NOT NULL REFERENCES dealers(id),
  title           VARCHAR(255) NOT NULL,
  type            VARCHAR(30),  -- price_reduction|flash_sale|limited_stock|export
  discount_type   VARCHAR(20),  -- percent|fixed_aed
  discount_value  DECIMAL(10,2),
  vehicle_ids     UUID[],
  target_filters  JSONB,    -- {make, model, year_range, price_range}
  notify_matching BOOLEAN DEFAULT true,
  starts_at       TIMESTAMPTZ NOT NULL,
  ends_at         TIMESTAMPTZ NOT NULL,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- PAYMENTS & SUBSCRIPTIONS
-- ─────────────────────────────────────────────
CREATE TABLE subscriptions (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id            UUID NOT NULL REFERENCES dealers(id),
  stripe_sub_id        VARCHAR(100),
  plan                 VARCHAR(30) NOT NULL,  -- basic|pro|enterprise
  status               VARCHAR(30) DEFAULT 'active',
  vehicle_limit        INT,
  ai_scans_per_month   INT,
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id       UUID NOT NULL REFERENCES dealers(id),
  subscription_id UUID REFERENCES subscriptions(id),
  stripe_pi_id    VARCHAR(100),
  amount_aed      DECIMAL(10,2),
  status          VARCHAR(30),  -- pending|succeeded|failed|refunded
  invoice_url     VARCHAR(500),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────────
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(50) NOT NULL,
  title       VARCHAR(255),
  body        TEXT,
  data        JSONB,
  channel     VARCHAR(20),  -- push|email|sms|whatsapp
  is_read     BOOLEAN DEFAULT false,
  sent_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- ANALYTICS EVENTS
-- ─────────────────────────────────────────────
CREATE TABLE analytics_events (
  id          BIGSERIAL PRIMARY KEY,
  dealer_id   UUID REFERENCES dealers(id),
  vehicle_id  UUID REFERENCES vehicles(id),
  user_id     UUID REFERENCES users(id),
  event_type  VARCHAR(50) NOT NULL,  -- view|inquiry|favorite|share|search
  meta        JSONB,
  ip          INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_analytics_dealer ON analytics_events(dealer_id, created_at DESC);
CREATE INDEX idx_analytics_vehicle ON analytics_events(vehicle_id, created_at DESC);
```

---

## 3. API STRUCTURE

### Base URL
```
Production: https://api.autotraderx.ae/v1
Staging:    https://api-staging.autotraderx.ae/v1
```

### Authentication
```
Authorization: Bearer <jwt_access_token>
X-Refresh-Token: <refresh_token>
```

### Endpoints

#### Auth
```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
POST   /auth/mfa/setup
POST   /auth/mfa/verify
POST   /auth/forgot-password
POST   /auth/reset-password
GET    /auth/oauth/:provider
GET    /auth/oauth/:provider/callback
```

#### Dealers
```
GET    /dealers                    # Public directory, paginated
GET    /dealers/:id                # Public profile
POST   /dealers                    # Create dealer (admin)
PATCH  /dealers/:id                # Update own dealer profile
GET    /dealers/me                 # Own profile + stats
POST   /dealers/:id/verify         # Admin: verify dealer
GET    /dealers/:id/reviews        # Public reviews
POST   /dealers/:id/reviews        # Submit review
GET    /dealers/:id/analytics      # Dashboard analytics
GET    /dealers/:id/staff          # Staff list
POST   /dealers/:id/staff          # Add staff member
```

#### Vehicles
```
GET    /vehicles                   # Marketplace search
GET    /vehicles/:id               # Vehicle detail
POST   /vehicles                   # Create listing
PATCH  /vehicles/:id               # Update listing
DELETE /vehicles/:id               # Archive listing
PATCH  /vehicles/:id/status        # Change status
GET    /vehicles/dealer/:id        # Dealer's inventory
POST   /vehicles/bulk              # Bulk create from CSV/Excel
POST   /vehicles/:id/images        # Upload images (S3 presigned)
DELETE /vehicles/:id/images/:imgId # Delete image
POST   /vehicles/:id/duplicate     # AI duplicate detection
GET    /vehicles/:id/price-history # Price change log
```

#### AI Endpoints
```
POST   /ai/recognize               # Upload 1-2 photos → AI returns vehicle data
POST   /ai/vin-decode              # VIN → full specs
POST   /ai/price-suggest           # Vehicle data → suggested price range
POST   /ai/generate-description    # Vehicle data → full description + SEO
POST   /ai/detect-duplicate        # Check if vehicle already listed
```

#### Search
```
GET    /search/vehicles            # Full-text + faceted search
GET    /search/suggestions         # Autocomplete
GET    /search/popular             # Trending searches
GET    /search/filters             # Available filter counts
```

#### Alerts & Notifications
```
GET    /alerts                     # User's alerts
POST   /alerts                     # Create availability alert
PATCH  /alerts/:id                 # Update alert
DELETE /alerts/:id                 # Remove alert
GET    /notifications              # User notifications
PATCH  /notifications/:id/read     # Mark read
PATCH  /notifications/read-all     # Mark all read
```

#### CRM
```
GET    /crm/leads                  # Lead list (dealer)
POST   /crm/leads                  # Create lead
GET    /crm/leads/:id              # Lead detail
PATCH  /crm/leads/:id              # Update lead/stage
POST   /crm/leads/:id/activities   # Log activity
GET    /crm/pipeline               # Pipeline stats
```

#### Promotions
```
GET    /promotions                 # Active promotions (public)
POST   /promotions                 # Create promotion (dealer)
PATCH  /promotions/:id             # Update
DELETE /promotions/:id             # Cancel
```

#### Payments
```
GET    /billing/plans              # Subscription plans
POST   /billing/subscribe          # Subscribe to plan
POST   /billing/portal             # Stripe customer portal
GET    /billing/invoices           # Invoice history
POST   /billing/webhook            # Stripe webhook
```

#### Analytics
```
GET    /analytics/overview         # Dealer dashboard stats
GET    /analytics/inventory        # Stock analysis
GET    /analytics/leads            # Lead conversion funnel
GET    /analytics/revenue          # Revenue breakdown
GET    /analytics/trends           # Market trends
```

#### Admin
```
GET    /admin/dealers              # All dealers
PATCH  /admin/dealers/:id          # Admin update dealer
GET    /admin/vehicles             # All vehicles
GET    /admin/users                # All users
GET    /admin/analytics            # Platform-wide stats
GET    /admin/ai-usage             # AI scan usage
POST   /admin/impersonate/:userId  # Support impersonation
```

---

## 4. PROJECT FILE STRUCTURE

```
autotraderx/
├── apps/
│   ├── web/                           # Next.js 14 (App Router)
│   │   ├── app/
│   │   │   ├── (public)/
│   │   │   │   ├── page.tsx           # Homepage / marketplace
│   │   │   │   ├── vehicles/
│   │   │   │   │   ├── page.tsx       # Search results
│   │   │   │   │   └── [id]/page.tsx  # Vehicle detail
│   │   │   │   └── dealers/
│   │   │   │       ├── page.tsx       # Dealer directory
│   │   │   │       └── [id]/page.tsx  # Dealer profile
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dealer)/
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── inventory/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── add/page.tsx   # AI photo upload flow
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── crm/page.tsx
│   │   │   │   ├── pricing/page.tsx
│   │   │   │   ├── promotions/page.tsx
│   │   │   │   ├── analytics/page.tsx
│   │   │   │   └── settings/page.tsx
│   │   │   └── (admin)/
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── dealers/page.tsx
│   │   │       ├── vehicles/page.tsx
│   │   │       ├── users/page.tsx
│   │   │       └── analytics/page.tsx
│   │   ├── components/
│   │   │   ├── ui/                    # shadcn components
│   │   │   ├── marketplace/
│   │   │   │   ├── VehicleCard.tsx
│   │   │   │   ├── SearchFilters.tsx
│   │   │   │   ├── VehicleDetail.tsx
│   │   │   │   └── PriceTag.tsx
│   │   │   ├── inventory/
│   │   │   │   ├── AIPhotoUpload.tsx
│   │   │   │   ├── VehicleForm.tsx
│   │   │   │   ├── BulkUpload.tsx
│   │   │   │   └── InventoryTable.tsx
│   │   │   ├── dealer/
│   │   │   │   ├── DealerCard.tsx
│   │   │   │   ├── DealerProfile.tsx
│   │   │   │   └── DealerBadge.tsx
│   │   │   ├── crm/
│   │   │   │   ├── LeadPipeline.tsx
│   │   │   │   ├── LeadCard.tsx
│   │   │   │   └── ActivityLog.tsx
│   │   │   ├── analytics/
│   │   │   │   ├── StatsCard.tsx
│   │   │   │   ├── RevenueChart.tsx
│   │   │   │   └── InventoryChart.tsx
│   │   │   └── layout/
│   │   │       ├── Navbar.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       └── Footer.tsx
│   │   ├── lib/
│   │   │   ├── api.ts                 # API client (axios)
│   │   │   ├── auth.ts                # NextAuth config
│   │   │   ├── i18n.ts                # i18next (en/ar/fr)
│   │   │   ├── store.ts               # Zustand global state
│   │   │   └── utils.ts
│   │   └── middleware.ts              # Auth + i18n routing
│   │
│   └── api/                           # NestJS backend
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   │   ├── auth.module.ts
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── jwt.strategy.ts
│       │   │   │   └── mfa.service.ts
│       │   │   ├── dealers/
│       │   │   ├── vehicles/
│       │   │   ├── search/
│       │   │   ├── ai/
│       │   │   │   ├── ai.module.ts
│       │   │   │   ├── vision.service.ts
│       │   │   │   ├── vin.service.ts
│       │   │   │   ├── pricing-ml.service.ts
│       │   │   │   └── content-gen.service.ts
│       │   │   ├── crm/
│       │   │   ├── notifications/
│       │   │   ├── payments/
│       │   │   ├── analytics/
│       │   │   └── admin/
│       │   ├── common/
│       │   │   ├── guards/            # JwtAuthGuard, RolesGuard
│       │   │   ├── decorators/        # @Roles(), @CurrentUser()
│       │   │   ├── interceptors/      # LoggingInterceptor
│       │   │   ├── filters/           # HttpExceptionFilter
│       │   │   └── pipes/             # ValidationPipe
│       │   └── config/
│       │       ├── database.config.ts
│       │       ├── redis.config.ts
│       │       └── aws.config.ts
│       └── Dockerfile
│
├── packages/
│   ├── shared-types/                  # Shared TypeScript types
│   └── eslint-config/
│
├── infrastructure/
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── vpc.tf
│   │   ├── eks.tf
│   │   ├── rds.tf
│   │   ├── elasticache.tf
│   │   ├── elasticsearch.tf
│   │   └── s3.tf
│   ├── k8s/
│   │   ├── deployments/
│   │   ├── services/
│   │   ├── ingress.yaml
│   │   └── hpa.yaml
│   └── docker/
│       ├── docker-compose.yml
│       └── docker-compose.prod.yml
│
└── .github/
    └── workflows/
        ├── ci.yml
        └── deploy.yml
```

---

## 5. KEY FRONTEND CODE

### AI Photo Upload Component (Next.js / TypeScript)

```typescript
// apps/web/components/inventory/AIPhotoUpload.tsx
'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Loader2, Upload, CheckCircle2, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';
import type { AIVehicleData } from '@/types';

interface AIPhotoUploadProps {
  onRecognized: (data: AIVehicleData) => void;
}

export function AIPhotoUpload({ onRecognized }: AIPhotoUploadProps) {
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState('');

  const onDrop = useCallback((accepted: File[]) => {
    const files = accepted.slice(0, 2); // max 2 photos
    setPhotos(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 2,
    maxSize: 15 * 1024 * 1024, // 15MB
  });

  const analyzePhotos = async () => {
    if (photos.length === 0) return;
    setStatus('analyzing');

    const steps = [
      'Detecting vehicle...',
      'Extracting make & model...',
      'Reading VIN if visible...',
      'Analyzing trim & specs...',
      'Estimating market value...',
      'Generating description...',
    ];

    let step = 0;
    const interval = setInterval(() => {
      if (step < steps.length) setProgress(steps[step++]);
    }, 2000);

    try {
      const formData = new FormData();
      photos.forEach(p => formData.append('photos', p));

      const { data } = await api.post<AIVehicleData>('/ai/recognize', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      clearInterval(interval);
      setStatus('done');
      onRecognized(data);
    } catch {
      clearInterval(interval);
      setStatus('error');
    }
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'border-gray-200 hover:border-gray-400'}`}
      >
        <input {...getInputProps()} />
        <Camera className="mx-auto mb-3 text-gray-400" size={40} />
        <p className="text-sm font-medium">Drop 1–2 vehicle photos here</p>
        <p className="text-xs text-muted-foreground mt-1">
          AI detects make, model, year, trim, color, specs in under 15 seconds
        </p>
      </div>

      {previews.length > 0 && (
        <div className="flex gap-3">
          {previews.map((src, i) => (
            <div key={i} className="relative w-40 h-28 rounded-lg overflow-hidden border">
              <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}

      {status === 'analyzing' && (
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950">
          <CardContent className="p-4 flex items-center gap-3">
            <Loader2 className="animate-spin text-blue-500" size={20} />
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
              {progress}
            </span>
          </CardContent>
        </Card>
      )}

      {status === 'done' && (
        <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
          <CheckCircle2 size={18} />
          Vehicle recognized — please review and confirm below
        </div>
      )}

      <Button
        onClick={analyzePhotos}
        disabled={photos.length === 0 || status === 'analyzing'}
        className="w-full"
        size="lg"
      >
        {status === 'analyzing' ? (
          <><Loader2 className="animate-spin mr-2" size={16} /> Analyzing with AI...</>
        ) : (
          <><Upload className="mr-2" size={16} /> Analyze with AI</>
        )}
      </Button>
    </div>
  );
}
```

### Vehicle Search (Elasticsearch-powered)

```typescript
// apps/web/components/marketplace/SearchFilters.tsx
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useVehicleSearch } from '@/hooks/useVehicleSearch';

const MAKES = ['Toyota', 'Lexus', 'Land Rover', 'BMW', 'Mercedes-Benz', 'Porsche', 'Nissan', 'Ford', 'Chevrolet', 'Mitsubishi'];
const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'PHEV'];
const BODY_TYPES = ['SUV', 'Sedan', 'Coupe', 'Pickup', 'Van', 'Convertible'];

export function SearchFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [priceRange, setPriceRange] = useState([0, 2000000]);

  const updateFilter = (key: string, value: string | number | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || value === '') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    next.set('page', '1');
    router.push(`/vehicles?${next.toString()}`, { scroll: false });
  };

  return (
    <aside className="w-72 shrink-0 space-y-6">
      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Make</label>
        <Select onValueChange={v => updateFilter('make', v)}>
          {MAKES.map(m => <option key={m} value={m}>{m}</option>)}
        </Select>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Price (AED)
        </label>
        <div className="flex items-center justify-between text-sm mb-2 mt-1">
          <span>{priceRange[0].toLocaleString()}</span>
          <span>{priceRange[1].toLocaleString()}</span>
        </div>
        <Slider
          min={0} max={2000000} step={5000}
          value={priceRange}
          onValueChange={setPriceRange}
          onValueCommit={([min, max]) => {
            updateFilter('price_min', min);
            updateFilter('price_max', max);
          }}
        />
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Body type</label>
        <div className="flex flex-wrap gap-2 mt-2">
          {BODY_TYPES.map(t => (
            <Badge
              key={t}
              variant={params.get('body_type') === t ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => updateFilter('body_type', params.get('body_type') === t ? null : t)}
            >
              {t}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Fuel type</label>
        <div className="flex flex-wrap gap-2 mt-2">
          {FUEL_TYPES.map(f => (
            <Badge
              key={f}
              variant={params.get('fuel_type') === f ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => updateFilter('fuel_type', params.get('fuel_type') === f ? null : f)}
            >
              {f}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Export eligible</label>
        <div className="flex gap-2 mt-2">
          <Button size="sm" variant={params.get('export') === 'true' ? 'default' : 'outline'}
            onClick={() => updateFilter('export', 'true')}>Yes</Button>
          <Button size="sm" variant="outline" onClick={() => router.push('/vehicles')}>Clear all</Button>
        </div>
      </div>
    </aside>
  );
}
```

---

## 6. BACKEND CORE CODE (NestJS)

### AI Vision Service

```typescript
// apps/api/src/modules/ai/vision.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { VehicleAIData } from './dto/vehicle-ai.dto';
import { PricingMlService } from './pricing-ml.service';
import { ContentGenService } from './content-gen.service';

@Injectable()
export class VisionService {
  private openai: OpenAI;

  constructor(
    private config: ConfigService,
    private pricingMl: PricingMlService,
    private contentGen: ContentGenService,
  ) {
    this.openai = new OpenAI({ apiKey: this.config.get('OPENAI_API_KEY') });
  }

  async recognizeVehicle(imageUrls: string[]): Promise<VehicleAIData> {
    const content: OpenAI.Chat.ChatCompletionContentPart[] = [
      {
        type: 'text',
        text: `You are an expert automotive analyst. Analyze the vehicle in this image and return a JSON object with these exact fields:
{
  "make": "string",
  "model": "string",
  "year": number,
  "generation": "string or null",
  "trim": "string or null",
  "body_type": "sedan|suv|coupe|pickup|van|truck|convertible|wagon",
  "exterior_color": "string",
  "interior_color": "string or null",
  "engine_type": "string or null",
  "fuel_type": "petrol|diesel|hybrid|electric|phev|unknown",
  "transmission": "automatic|manual|cvt|dct|unknown",
  "drive_type": "fwd|rwd|awd|4wd|unknown",
  "vin": "string or null",
  "confidence": number between 0 and 1,
  "confidence_notes": "string explaining any uncertainty"
}
Return ONLY valid JSON, no markdown.`,
      },
      ...imageUrls.map(url => ({
        type: 'image_url' as const,
        image_url: { url, detail: 'high' as const },
      })),
    ];

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content }],
      response_format: { type: 'json_object' },
      max_tokens: 800,
    });

    let vehicleData: Record<string, unknown>;
    try {
      vehicleData = JSON.parse(response.choices[0].message.content ?? '{}');
    } catch {
      throw new BadRequestException('AI could not parse vehicle data from image');
    }

    if (!vehicleData.make || !vehicleData.model) {
      throw new BadRequestException('No vehicle detected in image. Please use a clearer photo.');
    }

    // Enrich with pricing and content in parallel
    const [pricing, content_gen] = await Promise.all([
      this.pricingMl.suggestPrice(vehicleData as any),
      this.contentGen.generateListing(vehicleData as any),
    ]);

    return {
      ...vehicleData,
      ...pricing,
      ...content_gen,
    } as VehicleAIData;
  }
}
```

### Inventory Service with Elasticsearch Sync

```typescript
// apps/api/src/modules/vehicles/vehicles.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { Vehicle } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { SearchVehiclesDto } from './dto/search-vehicles.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle) private repo: Repository<Vehicle>,
    private es: ElasticsearchService,
    @InjectRedis() private redis: Redis,
    private dataSource: DataSource,
    private events: EventEmitter2,
    private notifications: NotificationsService,
  ) {}

  async create(dealerId: string, dto: CreateVehicleDto): Promise<Vehicle> {
    const vehicle = this.repo.create({ ...dto, dealer_id: dealerId });
    const saved = await this.repo.save(vehicle);

    // Index in Elasticsearch async
    await this.indexVehicle(saved);

    // Fire event for alert matching
    this.events.emit('vehicle.created', { vehicle: saved });

    return saved;
  }

  async search(dto: SearchVehiclesDto) {
    const cacheKey = `search:${JSON.stringify(dto)}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const must: object[] = [{ term: { status: 'available' } }];
    const filter: object[] = [];

    if (dto.q) {
      must.push({
        multi_match: {
          query: dto.q,
          fields: ['make^3', 'model^3', 'trim^2', 'title^2', 'description'],
          fuzziness: 'AUTO',
        },
      });
    }

    if (dto.make) filter.push({ term: { 'make.keyword': dto.make } });
    if (dto.model) filter.push({ term: { 'model.keyword': dto.model } });
    if (dto.fuel_type) filter.push({ term: { fuel_type: dto.fuel_type } });
    if (dto.body_type) filter.push({ term: { body_type: dto.body_type } });
    if (dto.export_eligible) filter.push({ term: { export_eligible: true } });

    if (dto.year_min || dto.year_max) {
      filter.push({ range: { year: { gte: dto.year_min, lte: dto.year_max } } });
    }
    if (dto.price_min || dto.price_max) {
      filter.push({ range: { price_aed: { gte: dto.price_min, lte: dto.price_max } } });
    }

    const result = await this.es.search({
      index: 'vehicles',
      from: ((dto.page ?? 1) - 1) * (dto.limit ?? 24),
      size: dto.limit ?? 24,
      body: {
        query: { bool: { must, filter } },
        sort: this.buildSort(dto.sort),
        aggs: {
          makes: { terms: { field: 'make.keyword', size: 30 } },
          body_types: { terms: { field: 'body_type.keyword', size: 10 } },
          fuel_types: { terms: { field: 'fuel_type.keyword', size: 10 } },
          price_stats: { stats: { field: 'price_aed' } },
        },
      },
    });

    const response = {
      total: (result.hits.total as any).value,
      vehicles: result.hits.hits.map(h => h._source),
      facets: {
        makes: (result.aggregations?.makes as any)?.buckets,
        body_types: (result.aggregations?.body_types as any)?.buckets,
        fuel_types: (result.aggregations?.fuel_types as any)?.buckets,
        price_stats: result.aggregations?.price_stats,
      },
    };

    await this.redis.setex(cacheKey, 60, JSON.stringify(response)); // 60s cache
    return response;
  }

  private buildSort(sort?: string) {
    const sorts: Record<string, object[]> = {
      price_asc: [{ price_aed: 'asc' }],
      price_desc: [{ price_aed: 'desc' }],
      newest: [{ listed_at: 'desc' }],
      oldest: [{ listed_at: 'asc' }],
      mileage: [{ mileage_km: 'asc' }],
    };
    return sorts[sort ?? 'newest'];
  }

  async updateStatus(id: string, status: string, userId: string) {
    const vehicle = await this.repo.findOneOrFail({ where: { id } });
    const old = vehicle.status;
    vehicle.status = status;
    await this.repo.save(vehicle);

    // Log history
    await this.dataSource.query(
      `INSERT INTO vehicle_status_history(vehicle_id, old_status, new_status, changed_by)
       VALUES($1,$2,$3,$4)`,
      [id, old, status, userId],
    );

    // Update ES
    await this.es.update({ index: 'vehicles', id, body: { doc: { status } } });

    // Notify interested parties
    if (status === 'available') {
      this.events.emit('vehicle.available', { vehicle });
    }
  }

  private async indexVehicle(v: Vehicle) {
    await this.es.index({
      index: 'vehicles',
      id: v.id,
      body: {
        id: v.id, dealer_id: v.dealer_id, status: v.status,
        make: v.make, model: v.model, year: v.year,
        trim: v.trim, body_type: v.body_type,
        fuel_type: v.fuel_type, transmission: v.transmission,
        exterior_color: v.exterior_color,
        price_aed: v.price_aed, mileage_km: v.mileage_km,
        export_eligible: v.export_eligible, gcc_spec: v.gcc_spec,
        primary_image_url: v.primary_image_url,
        title: v.title, description: v.description,
        listed_at: v.listed_at,
      },
    });
  }
}
```

### Alert Matching (Event-Driven)

```typescript
// apps/api/src/modules/notifications/alert-matcher.service.ts
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AvailabilityAlert } from './entities/availability-alert.entity';
import { NotificationsService } from './notifications.service';
import { Vehicle } from '../vehicles/entities/vehicle.entity';

@Injectable()
export class AlertMatcherService {
  constructor(
    @InjectRepository(AvailabilityAlert) private alertRepo: Repository<AvailabilityAlert>,
    private notifications: NotificationsService,
  ) {}

  @OnEvent('vehicle.created')
  @OnEvent('vehicle.available')
  async matchAlerts({ vehicle }: { vehicle: Vehicle }) {
    const alerts = await this.alertRepo
      .createQueryBuilder('a')
      .where('a.is_active = true')
      .andWhere('(a.make IS NULL OR LOWER(a.make) = LOWER(:make))', { make: vehicle.make })
      .andWhere('(a.model IS NULL OR LOWER(a.model) = LOWER(:model))', { model: vehicle.model })
      .andWhere('(a.year_min IS NULL OR :year >= a.year_min)', { year: vehicle.year })
      .andWhere('(a.year_max IS NULL OR :year <= a.year_max)', { year: vehicle.year })
      .andWhere('(a.price_min_aed IS NULL OR :price >= a.price_min_aed)', { price: vehicle.price_aed })
      .andWhere('(a.price_max_aed IS NULL OR :price <= a.price_max_aed)', { price: vehicle.price_aed })
      .getMany();

    const title = `${vehicle.year} ${vehicle.make} ${vehicle.model} is now available`;
    const body = `AED ${vehicle.price_aed.toLocaleString()} · ${vehicle.mileage_km?.toLocaleString()} km`;

    await Promise.allSettled(
      alerts.map(alert =>
        this.notifications.send({
          userId: alert.user_id,
          type: 'availability_alert',
          title,
          body,
          data: { vehicleId: vehicle.id },
          channels: alert.channels,
        }),
      ),
    );
  }
}
```

---

## 7. AI ARCHITECTURE

### Vision Pipeline (< 15 seconds)

```
Dealer uploads photo
        ↓
[1] Image validation & compression (Sharp) — ~0.5s
        ↓
[2] S3 upload + presigned URL — ~1s
        ↓
[3] OpenAI GPT-4o Vision API call — ~3–6s
    • Prompt: make, model, year, trim, color, body type,
      engine, fuel, transmission, VIN if visible
        ↓
[4] VIN decode (if detected) — ~0.5s
    • NHTSA API → full factory specs
        ↓
[5] Price ML inference — ~0.5s
    • Features: make, model, year, trim, mileage,
      country, current market demand
    • Output: suggested, min, max price (AED)
        ↓
[6] GPT-4o content generation — ~3–4s
    • Title, full description, SEO meta,
      technical specs bullet list
        ↓
[7] Duplicate detection — ~0.5s
    • Elasticsearch percolator query on VIN + make+model+color
        ↓
Total: ~8–12 seconds typical, target < 15s
```

### Price Prediction Model

```python
# Feature vector for pricing model
features = {
  'make_encoded':     label_encoded,
  'model_encoded':    label_encoded,
  'year':             int,
  'mileage_km':       float,
  'trim_encoded':     label_encoded,
  'fuel_type':        one_hot,
  'transmission':     one_hot,
  'body_type':        one_hot,
  'gcc_spec':         boolean,
  'country_of_origin': one_hot,
  'days_since_model_launch': int,
  'avg_market_price_30d': float,  # from analytics_events
  'inventory_count_same_model': int,
  'demand_score':     float,  # search impressions / listings ratio
}

# Model: XGBoost Regressor
# Training data: historical sold vehicles + prices
# Retrain: weekly via SageMaker Training Job
# Serve: SageMaker Endpoint → /ai/price-suggest
# Target MAPE: < 8%
```

---

## 8. SECURITY ARCHITECTURE

```
┌─────────────────────────────────────────────────────┐
│                 SECURITY LAYERS                      │
├─────────────────────────────────────────────────────┤
│ WAF (AWS)          DDoS · OWASP Top 10 · Bot block  │
│ API Gateway        Rate limit: 100 req/min/IP        │
│ JWT Auth           Access: 15min · Refresh: 7 days  │
│ MFA (TOTP)         Required for admin, optional user│
│ RBAC               super_admin|manager|dealer|staff │
│ Row-Level Security dealers only see own data        │
│ Encryption at rest RDS + S3 AES-256                 │
│ TLS 1.3            All traffic HTTPS only           │
│ Secrets Manager    No .env in code, AWS SSM         │
│ Audit Log          All writes timestamped + user_id │
│ GDPR/PDP           Data deletion, consent tracking  │
│ PCI DSS Scope      Stripe.js — no card data on      │
│                    our servers                      │
└─────────────────────────────────────────────────────┘
```

---

## 9. DOCKER SETUP

### docker-compose.yml (Development)

```yaml
version: '3.9'

services:
  web:
    build: ./apps/web
    ports: ['3000:3000']
    environment:
      - NEXT_PUBLIC_API_URL=http://api:4000/v1
    depends_on: [api]
    volumes:
      - ./apps/web:/app
      - /app/node_modules
      - /app/.next

  api:
    build: ./apps/api
    ports: ['4000:4000']
    env_file: .env
    depends_on: [postgres, redis, elasticsearch]
    volumes:
      - ./apps/api/src:/app/src

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: autotraderx
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASS}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports: ['5432:5432']

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASS}
    ports: ['6379:6379']
    volumes:
      - redisdata:/data

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.13.0
    environment:
      - discovery.type=single-node
      - ES_JAVA_OPTS=-Xms512m -Xmx512m
      - xpack.security.enabled=false
    ports: ['9200:9200']
    volumes:
      - esdata:/usr/share/elasticsearch/data

volumes:
  pgdata:
  redisdata:
  esdata:
```

### Production Dockerfile (API)

```dockerfile
# apps/api/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s \
  CMD wget -qO- http://localhost:4000/health || exit 1
CMD ["node", "dist/main.js"]
```

---

## 10. CI/CD PIPELINE

### .github/workflows/deploy.yml

```yaml
name: Deploy to AWS EKS

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  ECR_REGISTRY: ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.me-central-1.amazonaws.com
  EKS_CLUSTER: autotraderx-prod

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run lint
      - run: npm run test:ci
      - run: npm run test:e2e

  security:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - name: SAST scan
        uses: github/codeql-action/analyze@v3
      - name: Dependency audit
        run: npm audit --audit-level=high
      - name: Docker image scan
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          severity: 'CRITICAL,HIGH'

  build-and-push:
    runs-on: ubuntu-latest
    needs: security
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: me-central-1  # Dubai region

      - name: Login to ECR
        uses: aws-actions/amazon-ecr-login@v2

      - name: Build & push API
        run: |
          docker build -t $ECR_REGISTRY/autotraderx-api:${{ github.sha }} ./apps/api
          docker push $ECR_REGISTRY/autotraderx-api:${{ github.sha }}
          docker tag $ECR_REGISTRY/autotraderx-api:${{ github.sha }} \
            $ECR_REGISTRY/autotraderx-api:latest
          docker push $ECR_REGISTRY/autotraderx-api:latest

      - name: Build & push Web
        run: |
          docker build -t $ECR_REGISTRY/autotraderx-web:${{ github.sha }} ./apps/web
          docker push $ECR_REGISTRY/autotraderx-web:${{ github.sha }}

  deploy:
    runs-on: ubuntu-latest
    needs: build-and-push
    environment: production
    steps:
      - name: Update kubeconfig
        run: aws eks update-kubeconfig --name $EKS_CLUSTER --region me-central-1

      - name: Deploy to EKS
        run: |
          kubectl set image deployment/api \
            api=$ECR_REGISTRY/autotraderx-api:${{ github.sha }} \
            -n production
          kubectl set image deployment/web \
            web=$ECR_REGISTRY/autotraderx-web:${{ github.sha }} \
            -n production
          kubectl rollout status deployment/api -n production --timeout=300s
          kubectl rollout status deployment/web -n production --timeout=300s

      - name: Run DB migrations
        run: |
          kubectl exec deployment/api -n production -- \
            npm run migration:run

      - name: Notify Slack
        uses: slackapi/slack-github-action@v1.26.0
        with:
          payload: '{"text":"✅ AutoTradeX deployed to production — ${{ github.sha }}"}'
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

---

## 11. KUBERNETES MANIFESTS

```yaml
# infrastructure/k8s/deployments/api.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ECR_REGISTRY/autotraderx-api:latest
          ports: [{ containerPort: 4000 }]
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits:   { cpu: 1000m, memory: 2Gi }
          envFrom:
            - secretRef: { name: api-secrets }
          livenessProbe:
            httpGet: { path: /health, port: 4000 }
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet: { path: /health/ready, port: 4000 }
            initialDelaySeconds: 10
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 3
  maxReplicas: 50
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

---

## 12. SUBSCRIPTION PLANS

| Feature                    | Basic (AED 299/mo) | Pro (AED 799/mo) | Enterprise (AED 1,999/mo) |
|----------------------------|--------------------|------------------|---------------------------|
| Vehicle listings           | 50                 | 500              | Unlimited                 |
| AI scans / month           | 50                 | 500              | Unlimited                 |
| Team members               | 1                  | 5                | Unlimited                 |
| Featured in directory      | ✗                  | ✓                | ✓ Priority                |
| Analytics dashboard        | Basic              | Full             | Full + Export             |
| CRM pipeline               | ✗                  | ✓                | ✓                         |
| WhatsApp notifications     | ✗                  | ✓                | ✓                         |
| API access                 | ✗                  | ✗                | ✓                         |
| Dedicated support          | ✗                  | ✗                | ✓                         |
| Custom domain              | ✗                  | ✗                | ✓                         |

---

## 13. ENVIRONMENT VARIABLES (.env)

```bash
# App
NODE_ENV=production
PORT=4000
APP_URL=https://app.autotraderx.ae
API_URL=https://api.autotraderx.ae

# Database
DATABASE_URL=postgresql://user:pass@rds-endpoint:5432/autotraderx
DATABASE_SSL=true

# Redis
REDIS_URL=redis://:pass@elasticache-endpoint:6379/0

# Elasticsearch
ELASTICSEARCH_URL=https://es-endpoint:9200
ELASTICSEARCH_API_KEY=xxx

# JWT
JWT_ACCESS_SECRET=<256-bit random>
JWT_REFRESH_SECRET=<256-bit random>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# AWS
AWS_REGION=me-central-1
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
S3_BUCKET=autotraderx-media-prod
CLOUDFRONT_URL=https://media.autotraderx.ae

# OpenAI
OPENAI_API_KEY=sk-xxx

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Twilio
TWILIO_ACCOUNT_SID=ACxxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE=+971xxxxxxxx
TWILIO_WA_FROM=whatsapp:+971xxxxxxxx

# SendGrid
SENDGRID_API_KEY=SG.xxx
EMAIL_FROM=noreply@autotraderx.ae

# Firebase
FCM_PROJECT_ID=autotraderx
FCM_CLIENT_EMAIL=firebase-adminsdk@autotraderx.iam.gserviceaccount.com
FCM_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

# NHTSA VIN API (free)
VIN_DECODE_URL=https://vpic.nhtsa.dot.gov/api/vehicles/decodevin
```

---

## 14. PERFORMANCE TARGETS & MONITORING

```
API Response Times (p99):
  GET /vehicles (search)     < 300ms
  POST /ai/recognize         < 15s
  GET /dealers/:id           < 80ms
  POST /vehicles             < 200ms

Scalability:
  1,000,000 vehicles indexed in Elasticsearch → avg search < 50ms
  50,000 concurrent dealers → EKS HPA scales 3→50 pods
  10,000 concurrent users → handled via CDN + Redis cache

Monitoring Stack:
  - DataDog APM: traces every API call
  - CloudWatch: infrastructure metrics + alarms
  - Sentry: frontend + backend error tracking
  - PagerDuty: on-call alerting
  - Grafana: business metrics dashboards

Uptime SLA: 99.9% (< 9h downtime/year)
```

---

## 15. LAUNCH CHECKLIST

- [ ] Domain registered (autotraderx.ae)
- [ ] Dubai TRA registration
- [ ] SSL certificates (ACM)
- [ ] WAF rules configured
- [ ] RDS Multi-AZ enabled
- [ ] S3 versioning + lifecycle rules
- [ ] Elasticsearch snapshots to S3
- [ ] Redis AOF persistence enabled
- [ ] Stripe webhooks registered
- [ ] Twilio WhatsApp Business API approved
- [ ] Firebase project created + FCM enabled
- [ ] OpenAI API key with usage limits set
- [ ] SendGrid domain verified
- [ ] DKIM/SPF/DMARC configured
- [ ] Load test: k6 script for 10K concurrent users
- [ ] Penetration test (OWASP ZAP)
- [ ] GDPR/UAE PDPL compliance review
- [ ] Admin panel seeded with test dealers
- [ ] Arabic RTL layout QA
- [ ] Mobile PWA tested on iOS Safari + Android Chrome
- [ ] Backup & restore drill completed

