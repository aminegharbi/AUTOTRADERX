-- ═══════════════════════════════════════════════════════════════
-- AutoTradeX Dubai — PostgreSQL Init Script
-- Runs automatically on first container start
-- ═══════════════════════════════════════════════════════════════

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  phone         VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(30) NOT NULL DEFAULT 'dealer',
  lang          VARCHAR(10) DEFAULT 'en',
  is_active     BOOLEAN DEFAULT true,
  mfa_secret    VARCHAR(100),
  mfa_enabled   BOOLEAN DEFAULT false,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  device_info JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── DEALERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dealers (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID UNIQUE REFERENCES users(id),
  company_name        VARCHAR(255) NOT NULL,
  trade_license       VARCHAR(100),
  free_zone           VARCHAR(100),
  dealer_type         VARCHAR(30) DEFAULT 'dealer',
  description         TEXT,
  logo_url            VARCHAR(500),
  banner_url          VARCHAR(500),
  phone               VARCHAR(30),
  whatsapp            VARCHAR(100),
  email               VARCHAR(255),
  website             VARCHAR(500),
  address             TEXT,
  lat                 DECIMAL(10,8),
  lng                 DECIMAL(11,8),
  languages           VARCHAR(10)[] DEFAULT '{en}',
  export_destinations VARCHAR(3)[],
  specialties         VARCHAR(50)[],
  is_verified         BOOLEAN DEFAULT false,
  is_featured         BOOLEAN DEFAULT false,
  is_active           BOOLEAN DEFAULT true,
  rating              DECIMAL(3,2) DEFAULT 0,
  review_count        INT DEFAULT 0,
  subscription_tier   VARCHAR(30) DEFAULT 'basic',
  subscription_exp    TIMESTAMPTZ,
  google_place_id     VARCHAR(255) UNIQUE,
  google_maps_url     VARCHAR(500),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dealers_free_zone    ON dealers(free_zone);
CREATE INDEX IF NOT EXISTS idx_dealers_verified     ON dealers(is_verified);
CREATE INDEX IF NOT EXISTS idx_dealers_name_trgm    ON dealers USING gin(company_name gin_trgm_ops);

-- ─── VEHICLES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vehicles (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id         UUID NOT NULL REFERENCES dealers(id),
  vin               VARCHAR(17) UNIQUE,
  status            VARCHAR(30) DEFAULT 'available',
  make              VARCHAR(100) NOT NULL,
  model             VARCHAR(100) NOT NULL,
  year              SMALLINT NOT NULL,
  generation        VARCHAR(50),
  trim              VARCHAR(100),
  body_type         VARCHAR(50),
  mileage_km        INT,
  condition         VARCHAR(30) DEFAULT 'used',
  engine_type       VARCHAR(50),
  fuel_type         VARCHAR(30),
  transmission      VARCHAR(30),
  drive_type        VARCHAR(10),
  horsepower        SMALLINT,
  cylinders         SMALLINT,
  displacement_cc   SMALLINT,
  doors             SMALLINT,
  seats             SMALLINT,
  exterior_color    VARCHAR(50),
  interior_color    VARCHAR(50),
  interior_material VARCHAR(30),
  wheel_size        VARCHAR(20),
  price_aed         DECIMAL(12,2) NOT NULL,
  price_negotiable  BOOLEAN DEFAULT true,
  ai_suggested_price DECIMAL(12,2),
  ai_min_price      DECIMAL(12,2),
  ai_max_price      DECIMAL(12,2),
  cost_price_aed    DECIMAL(12,2),
  country_of_origin VARCHAR(3),
  gcc_spec          BOOLEAN DEFAULT false,
  export_eligible   BOOLEAN DEFAULT true,
  customs_cleared   BOOLEAN DEFAULT false,
  title             VARCHAR(255),
  description       TEXT,
  specs_json        JSONB,
  features          TEXT[],
  seo_keywords      TEXT[],
  primary_image_url VARCHAR(500),
  image_urls        VARCHAR(500)[],
  view_count        INT DEFAULT 0,
  inquiry_count     INT DEFAULT 0,
  ai_confidence     DECIMAL(4,3),
  ai_processed_at   TIMESTAMPTZ,
  ai_raw_response   JSONB,
  listed_at         TIMESTAMPTZ DEFAULT NOW(),
  sold_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent guards for schemas created before ai_raw_response was added.
-- Safe to keep here: re-runs do nothing on an up-to-date DB.
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS ai_raw_response JSONB;

CREATE INDEX IF NOT EXISTS idx_vehicles_dealer    ON vehicles(dealer_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_status    ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_make_model ON vehicles(make, model);
CREATE INDEX IF NOT EXISTS idx_vehicles_price     ON vehicles(price_aed);
CREATE INDEX IF NOT EXISTS idx_vehicles_year      ON vehicles(year);
CREATE INDEX IF NOT EXISTS idx_vehicles_listed    ON vehicles(listed_at DESC);

-- ─── VEHICLE CATALOG (BRANDS + MODELS) ──────────────────────
-- Reference catalog used by the AI vision matcher to canonicalize
-- detected (make, model) tuples and walk the parent_group hierarchy
-- (e.g. Denza → BYD Group, Zeekr → Geely Holding Group, …).

CREATE TABLE IF NOT EXISTS vehicle_brands (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug            VARCHAR(80) UNIQUE NOT NULL,    -- 'toyota', 'land-rover'
  name            VARCHAR(100) UNIQUE NOT NULL,   -- 'Toyota', 'Land Rover'
  country_origin  VARCHAR(120),
  parent_group    VARCHAR(160),                   -- e.g. 'BYD Group', 'Geely Holding Group', 'Chery Group'
  market_position TEXT,
  logo_url        VARCHAR(500),
  aliases         TEXT[],                         -- alternate spellings used by the vision matcher
  is_active       BOOLEAN DEFAULT true,
  display_order   SMALLINT DEFAULT 100,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_brands_parent_group ON vehicle_brands(parent_group);
CREATE INDEX IF NOT EXISTS idx_brands_country      ON vehicle_brands(country_origin);
CREATE INDEX IF NOT EXISTS idx_brands_name_trgm    ON vehicle_brands USING gin(name gin_trgm_ops);

CREATE TABLE IF NOT EXISTS vehicle_models (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id              UUID NOT NULL REFERENCES vehicle_brands(id) ON DELETE CASCADE,
  slug                  VARCHAR(140) NOT NULL,
  name                  VARCHAR(140) NOT NULL,
  segment               VARCHAR(140),
  body_type             VARCHAR(50),
  year_min              SMALLINT,
  year_max              SMALLINT,
  years_available       VARCHAR(40),              -- raw '2021-2026' string
  generations           TEXT[],
  trims                 TEXT[],
  transmission_options  TEXT[],
  drive_types           TEXT[],
  fuel_types            TEXT[],
  seats                 SMALLINT[],
  engines               JSONB,
  dimensions_mm         JSONB,
  export_popularity     VARCHAR(20),              -- 'low' | 'medium' | 'high' | 'very_high'
  gcc_spec_default      BOOLEAN DEFAULT true,
  aliases               TEXT[],
  is_active             BOOLEAN DEFAULT true,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (brand_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_models_brand           ON vehicle_models(brand_id);
CREATE INDEX IF NOT EXISTS idx_models_body_type       ON vehicle_models(body_type);
CREATE INDEX IF NOT EXISTS idx_models_export_pop      ON vehicle_models(export_popularity);
CREATE INDEX IF NOT EXISTS idx_models_name_trgm       ON vehicle_models USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_models_fuel_types_gin  ON vehicle_models USING gin(fuel_types);

-- Convenience flat view for the AI vision matcher: one row per (brand, model)
-- with parent_group, country, alias arrays — fast trigram lookup.
CREATE OR REPLACE VIEW vehicle_catalog AS
SELECT
  m.id                     AS model_id,
  m.name                   AS model_name,
  m.slug                   AS model_slug,
  b.id                     AS brand_id,
  b.name                   AS brand_name,
  b.slug                   AS brand_slug,
  b.country_origin,
  b.parent_group,
  b.market_position,
  m.segment,
  m.body_type,
  m.year_min,
  m.year_max,
  m.generations,
  m.trims,
  m.fuel_types,
  m.transmission_options,
  m.drive_types,
  m.export_popularity,
  m.gcc_spec_default,
  COALESCE(b.aliases, '{}') || COALESCE(m.aliases, '{}') AS all_aliases
FROM vehicle_models m
JOIN vehicle_brands b ON b.id = m.brand_id
WHERE m.is_active AND b.is_active;

-- Link existing vehicles to the catalog (optional FKs — non-breaking).
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS brand_id UUID REFERENCES vehicle_brands(id);
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS model_id UUID REFERENCES vehicle_models(id);

CREATE INDEX IF NOT EXISTS idx_vehicles_brand_id ON vehicles(brand_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_model_id ON vehicles(model_id);

-- ─── LEADS / CRM ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leads (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id   UUID NOT NULL REFERENCES dealers(id),
  vehicle_id  UUID REFERENCES vehicles(id),
  user_id     UUID REFERENCES users(id),
  name        VARCHAR(255),
  email       VARCHAR(255),
  phone       VARCHAR(30),
  whatsapp    VARCHAR(30),
  country     VARCHAR(3),
  stage       VARCHAR(30) DEFAULT 'lead',
  source      VARCHAR(50),
  priority    VARCHAR(10) DEFAULT 'medium',
  assigned_to UUID REFERENCES users(id),
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AVAILABILITY ALERTS ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS availability_alerts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  make          VARCHAR(100),
  model         VARCHAR(100),
  year_min      SMALLINT,
  year_max      SMALLINT,
  price_min_aed DECIMAL(12,2),
  price_max_aed DECIMAL(12,2),
  fuel_type     VARCHAR(30),
  channels      VARCHAR(20)[] DEFAULT '{push}',
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(50) NOT NULL,
  title      VARCHAR(255),
  body       TEXT,
  data       JSONB,
  channel    VARCHAR(20),
  is_read    BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUBSCRIPTIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id            UUID NOT NULL REFERENCES dealers(id),
  stripe_sub_id        VARCHAR(100),
  plan                 VARCHAR(30) NOT NULL,
  status               VARCHAR(30) DEFAULT 'active',
  vehicle_limit        INT,
  ai_scans_per_month   INT,
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SEED: Admin user ────────────────────────────────────────
-- Password: Admin@2024 (bcrypt hash — change in production!)
INSERT INTO users (email, password_hash, role, lang)
VALUES (
  'admin@autotraderx.ae',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBpj2Dw4A9GnFS',
  'super_admin',
  'en'
) ON CONFLICT (email) DO NOTHING;

-- Log completion
DO $$ BEGIN
  RAISE NOTICE 'AutoTradeX schema initialized successfully at %', NOW();
END $$;
