// ───────────────────────────────────────────────────────────
// AutoTradeX — shared frontend types
// ───────────────────────────────────────────────────────────

export type VehicleStatus =
  | 'available'
  | 'reserved'
  | 'pending_payment'
  | 'sold'
  | 'exported'
  | 'in_transit'
  | 'archived';

export type StockVariantStatus = 'in_stock' | 'reserved' | 'sold' | 'incoming';

/**
 * A stock variant represents one specific color/option combination
 * for a vehicle "model row" in inventory. Lets a dealer track e.g.
 * 3 × Land Cruiser GR Sport (1 Black, 1 White, 1 Pearl) under
 * the same listing.
 */
export interface StockVariant {
  id: string;
  exterior_color: string;        // display name e.g. "Obsidian Black"
  exterior_color_hex?: string;   // for swatch e.g. "#0a0a0a"
  interior_color?: string;
  qty: number;                   // available units
  status: StockVariantStatus;
  price_adjustment_aed?: number; // delta vs base price (can be negative)
  vin?: string;                  // VIN specific to this unit (if qty=1)
  image_url?: string;            // optional photo of this variant
  notes?: string;
}

export interface Vehicle {
  id: string;
  dealer_id: string;
  vin?: string;
  status: VehicleStatus;
  make: string;
  model: string;
  year: number;
  generation?: string;
  trim?: string;
  body_type?: string;
  mileage_km?: number;
  condition?: string;
  engine_type?: string;
  fuel_type?: string;
  transmission?: string;
  drive_type?: string;
  horsepower?: number;
  cylinders?: number;
  exterior_color?: string;
  interior_color?: string;
  price_aed: number;
  price_negotiable?: boolean;
  ai_suggested_price?: number;
  ai_min_price?: number;
  ai_max_price?: number;
  country_of_origin?: string;
  gcc_spec?: boolean;
  export_eligible?: boolean;
  title?: string;
  description?: string;
  features?: string[];
  primary_image_url?: string;
  image_urls?: string[];
  ai_confidence?: number;
  listed_at: string;
  created_at: string;
  /** Per-color / per-trim stock variants (optional). */
  stock_variants?: StockVariant[];
  /** Catalog link: lets the UI walk make → brand → parent_group. */
  brand_id?: string;
  model_id?: string;
  parent_group?: string;
}

// ─── Market price comparison ──────────────────────────────────
/** A comparable market listing used by the price-comparison module. */
export interface MarketListing {
  id: string;
  make: string;
  model: string;
  year: number;
  trim?: string;
  mileage_km?: number;
  price_aed: number;
  /** "dubizzle", "autotrader.ae", "carswitch"… */
  source?: string;
  /** Distance from our listing in days (positive = older) */
  age_days?: number;
}

export interface MarketComparison {
  count: number;
  min: number;
  max: number;
  avg: number;
  median: number;
  /** Estimated 25th and 75th percentiles */
  p25?: number;
  p75?: number;
  /** AI-suggested fair-value band */
  ai_suggested?: number;
  ai_min?: number;
  ai_max?: number;
  /** Buckets for histogram (price, count) */
  histogram?: { bucket_min: number; bucket_max: number; count: number }[];
  /** Sample of comparable listings */
  similar?: MarketListing[];
}

// ─── Dealer + Auth ───────────────────────────────────────────
export interface Dealer {
  id: string;
  company_name: string;
  free_zone?: string;
  dealer_type?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  address?: string;
  lat?: number;
  lng?: number;
  languages?: string[];
  export_destinations?: string[];
  specialties?: string[];
  is_verified: boolean;
  is_featured: boolean;
  rating: number;
  review_count: number;
  subscription_tier: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'dealer' | 'sales' | 'viewer';
  avatar_url?: string;
  dealer?: Dealer;
}

// ─── AI vision payload ───────────────────────────────────────
export interface AIVehicleData {
  make: string;
  model: string;
  year: number;
  generation?: string;
  trim?: string;
  body_type?: string;
  exterior_color?: string;
  interior_color?: string;
  engine_type?: string;
  fuel_type?: string;
  transmission?: string;
  drive_type?: string;
  horsepower?: number;
  vin?: string;
  confidence: number;
  ai_suggested_price?: number;
  ai_min_price?: number;
  ai_max_price?: number;
  title?: string;
  description?: string;
  seo_keywords?: string[];
  features?: string[];
  processing_time_s?: number;
  // ── Catalog enrichment (parent_group hierarchy walk) ──
  brand_id?: string;
  model_id?: string;
  parent_group?: string;       // e.g. "BYD Group", "Geely Holding Group"
  country_origin?: string;
  market_position?: string;
  segment?: string;
  /** Walked hierarchy: parent_group → brand → model */
  brand_hierarchy?: string[];
  catalog_match?: {
    matched_via: 'exact' | 'alias' | 'trigram' | 'parent_group' | 'none';
    confidence: number;
  };
}

// ─── Vehicle catalog (brands + models) ───────────────────────
export interface CatalogEngine {
  name: string;
  displacement_cc?: number;
  power_hp?: number;
  torque_nm?: number;
  fuel?: string;
}

export interface CatalogDimensions {
  length?: number;
  width?: number;
  height?: number;
  wheelbase?: number;
}

export type ExportPopularity = 'low' | 'medium' | 'high' | 'very_high';

export interface VehicleBrand {
  id: string;
  slug: string;
  name: string;
  country_origin?: string;
  parent_group?: string;       // e.g. "BYD Group", "Geely Holding Group"
  market_position?: string;
  logo_url?: string;
  display_order?: number;
}

export interface VehicleModel {
  id: string;
  slug: string;
  name: string;
  segment?: string;
  body_type?: string;
  year_min?: number;
  year_max?: number;
  years_available?: string;
  generations?: string[];
  trims?: string[];
  transmission_options?: string[];
  drive_types?: string[];
  fuel_types?: string[];
  seats?: number[];
  engines?: CatalogEngine[];
  dimensions_mm?: CatalogDimensions;
  export_popularity?: ExportPopularity;
  gcc_spec_default?: boolean;
}

export interface CatalogBrand extends VehicleBrand {
  models: VehicleModel[];
}

export interface CatalogMatch {
  brand: VehicleBrand;
  model?: VehicleModel | null;
  hierarchy: string[];
  confidence: number;
  matched_via: 'exact' | 'alias' | 'trigram' | 'parent_group';
}

// ─── CRM ─────────────────────────────────────────────────────
export type LeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'negotiating'
  | 'won'
  | 'lost';

export interface Lead {
  id: string;
  dealer_id: string;
  vehicle_id?: string;
  vehicle?: Pick<Vehicle, 'id' | 'make' | 'model' | 'year' | 'primary_image_url'>;
  name?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  country?: string;
  stage: LeadStage;
  source?: string;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
  created_at: string;
  last_contact_at?: string;
}

// ─── Analytics ───────────────────────────────────────────────
export interface DashboardStats {
  total_stock: number;
  available: number;
  reserved: number;
  sold_this_month: number;
  revenue_this_month: number;
  avg_days_in_stock: number;
  leads_open: number;
  leads_won_rate: number;
  views_this_week: number;
}

export interface SalesPoint { date: string; sold: number; revenue: number; }
export interface InventoryByMakePoint { make: string; count: number; }
