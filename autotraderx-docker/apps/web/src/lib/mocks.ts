import type {
  Vehicle,
  Dealer,
  Lead,
  User,
  AIVehicleData,
  DashboardStats,
  SalesPoint,
  InventoryByMakePoint,
  StockVariant,
  MarketComparison,
  MarketListing,
} from '@/types';

const IMG = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=1200&q=70`;

export const MOCK_DEALER: Dealer = {
  id: 'd-001',
  company_name: 'Falcon Motors Dubai',
  free_zone: 'DUCAMZ',
  dealer_type: 'Multi-brand',
  phone: '+971 4 555 0123',
  whatsapp: '+971 50 555 0123',
  email: 'sales@falconmotors.ae',
  website: 'https://falconmotors.ae',
  address: 'Ras Al Khor — Dubai',
  lat: 25.1772, lng: 55.3553,
  languages: ['English', 'Arabic', 'Russian', 'French'],
  export_destinations: ['KSA', 'Oman', 'Kenya', 'Nigeria'],
  specialties: ['Luxury', 'SUV', 'GCC Spec'],
  is_verified: true,
  is_featured: true,
  rating: 4.8,
  review_count: 324,
  subscription_tier: 'pro',
};

export const MOCK_USER: User = {
  id: 'u-001',
  email: 'sales@falconmotors.ae',
  name: 'Aisha Al Mansoori',
  role: 'dealer',
  avatar_url: undefined,
  dealer: MOCK_DEALER,
};

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'v-1001', dealer_id: 'd-001', status: 'available',
    make: 'Toyota', model: 'Land Cruiser', year: 2023,
    trim: 'GR Sport', body_type: 'SUV',
    mileage_km: 28_500, condition: 'Excellent',
    engine_type: 'V6 Twin Turbo', fuel_type: 'Petrol',
    transmission: 'Automatic', drive_type: 'AWD',
    horsepower: 415, cylinders: 6,
    exterior_color: 'Black', interior_color: 'Tan',
    price_aed: 415_000, price_negotiable: true,
    ai_suggested_price: 420_000, ai_min_price: 395_000, ai_max_price: 445_000,
    country_of_origin: 'Japan', gcc_spec: true, export_eligible: true,
    title: '2023 Toyota Land Cruiser GR Sport — full options',
    description:
      'Pristine Land Cruiser GR Sport, fully optioned, single owner. GCC specifications, full service history at official Toyota.',
    features: ['360° Camera', 'Heated & Ventilated Seats', 'Adaptive Cruise', 'HUD', 'Premium Sound'],
    primary_image_url: IMG('photo-1503376780353-7e6692767b70'),
    image_urls: [IMG('photo-1503376780353-7e6692767b70'), IMG('photo-1542362567-b07e54358753')],
    ai_confidence: 0.96,
    listed_at: '2026-06-14T10:00:00Z',
    created_at: '2026-06-14T10:00:00Z',
    stock_variants: [
      { id: 'sv-1', exterior_color: 'Obsidian Black', exterior_color_hex: '#0b0b0d', interior_color: 'Tan',         qty: 2, status: 'in_stock',  price_adjustment_aed: 0 },
      { id: 'sv-2', exterior_color: 'Pearl White',    exterior_color_hex: '#f4f3ee', interior_color: 'Black',       qty: 1, status: 'in_stock',  price_adjustment_aed: 5000 },
      { id: 'sv-3', exterior_color: 'Sonic Silver',   exterior_color_hex: '#c9cdd1', interior_color: 'Black',       qty: 1, status: 'reserved',  price_adjustment_aed: 0 },
      { id: 'sv-4', exterior_color: 'Red Mica',       exterior_color_hex: '#9c1f2b', interior_color: 'Tan',         qty: 2, status: 'incoming',  price_adjustment_aed: 8000 },
    ],
  },
  {
    id: 'v-1002', dealer_id: 'd-001', status: 'available',
    make: 'BMW', model: 'X7', year: 2024,
    trim: 'M60i', body_type: 'SUV',
    mileage_km: 12_400, condition: 'Like New',
    engine_type: 'V8 Twin Turbo', fuel_type: 'Petrol',
    transmission: 'Automatic', drive_type: 'AWD',
    horsepower: 530, cylinders: 8,
    exterior_color: 'Alpine White', interior_color: 'Tartufo',
    price_aed: 565_000, price_negotiable: false,
    ai_suggested_price: 575_000, ai_min_price: 540_000, ai_max_price: 600_000,
    country_of_origin: 'Germany', gcc_spec: true, export_eligible: true,
    title: '2024 BMW X7 M60i — Executive package',
    description: 'Top-of-the-line X7 M60i with executive lounge, sky lounge roof, Bowers & Wilkins sound.',
    features: ['Executive Lounge', 'Sky Lounge', 'B&W Sound', 'Massage Seats', 'Laser Lights'],
    primary_image_url: IMG('photo-1555215695-3004980ad54e'),
    image_urls: [IMG('photo-1555215695-3004980ad54e')],
    ai_confidence: 0.97,
    listed_at: '2026-06-15T09:00:00Z',
    created_at: '2026-06-15T09:00:00Z',
  },
  {
    id: 'v-1003', dealer_id: 'd-001', status: 'reserved',
    make: 'Mercedes-Benz', model: 'G 63 AMG', year: 2022,
    body_type: 'SUV',
    mileage_km: 41_200, condition: 'Excellent',
    engine_type: 'V8 Bi-Turbo', fuel_type: 'Petrol',
    transmission: 'Automatic', drive_type: 'AWD',
    horsepower: 585,
    exterior_color: 'Obsidian Black', interior_color: 'Black',
    price_aed: 845_000, price_negotiable: true,
    ai_suggested_price: 860_000, ai_min_price: 820_000, ai_max_price: 900_000,
    gcc_spec: true, export_eligible: true,
    title: '2022 Mercedes-AMG G 63 — fully loaded',
    description: 'Iconic G-Wagon AMG, carbon fiber package, night package, fully serviced.',
    features: ['AMG Night Pkg', 'Carbon Fiber', 'Burmester Sound', 'Heated Steering'],
    primary_image_url: IMG('photo-1605559424843-9e4c228bf1c2'),
    image_urls: [IMG('photo-1605559424843-9e4c228bf1c2')],
    ai_confidence: 0.94,
    listed_at: '2026-06-12T11:00:00Z',
    created_at: '2026-06-12T11:00:00Z',
  },
  {
    id: 'v-1004', dealer_id: 'd-001', status: 'available',
    make: 'Porsche', model: '911 Carrera S', year: 2023,
    body_type: 'Coupe',
    mileage_km: 8_100, condition: 'Like New',
    engine_type: 'Flat-6 Turbo', fuel_type: 'Petrol',
    transmission: 'PDK', drive_type: 'RWD',
    horsepower: 443,
    exterior_color: 'GT Silver', interior_color: 'Black',
    price_aed: 535_000, price_negotiable: false,
    ai_suggested_price: 540_000, ai_min_price: 510_000, ai_max_price: 570_000,
    gcc_spec: true, export_eligible: true,
    title: '2023 Porsche 911 Carrera S — Sport Chrono',
    description: 'Sport Chrono Pack, PASM, sport exhaust, BOSE surround.',
    features: ['Sport Chrono', 'PASM', 'Sport Exhaust', 'BOSE'],
    primary_image_url: IMG('photo-1503376780353-7e6692767b70'),
    ai_confidence: 0.95,
    listed_at: '2026-06-10T11:00:00Z',
    created_at: '2026-06-10T11:00:00Z',
  },
  {
    id: 'v-1005', dealer_id: 'd-001', status: 'available',
    make: 'Range Rover', model: 'Autobiography LWB', year: 2024,
    body_type: 'SUV',
    mileage_km: 6_900, condition: 'Like New',
    engine_type: 'V8 Twin Turbo', fuel_type: 'Petrol',
    transmission: 'Automatic', drive_type: 'AWD',
    horsepower: 523,
    exterior_color: 'Santorini Black', interior_color: 'Caraway',
    price_aed: 925_000, price_negotiable: true,
    ai_suggested_price: 940_000, ai_min_price: 900_000, ai_max_price: 980_000,
    gcc_spec: true, export_eligible: true,
    title: '2024 Range Rover Autobiography LWB',
    description: 'Executive class rear seats, Meridian signature sound, panoramic roof.',
    features: ['Executive Rear', 'Meridian Sound', 'Pano Roof', 'Massage'],
    primary_image_url: IMG('photo-1606664515524-ed2f786a0bd6'),
    ai_confidence: 0.96,
    listed_at: '2026-06-11T11:00:00Z',
    created_at: '2026-06-11T11:00:00Z',
  },
  {
    id: 'v-1006', dealer_id: 'd-001', status: 'sold',
    make: 'Audi', model: 'RS6 Avant', year: 2023,
    body_type: 'Wagon',
    mileage_km: 22_300,
    engine_type: 'V8 Twin Turbo', fuel_type: 'Petrol',
    transmission: 'Tiptronic', drive_type: 'AWD',
    horsepower: 591,
    exterior_color: 'Nardo Grey', interior_color: 'Black',
    price_aed: 495_000,
    title: '2023 Audi RS6 Avant — Carbon pack',
    primary_image_url: IMG('photo-1612825173281-9a193378527e'),
    ai_confidence: 0.92,
    listed_at: '2026-05-30T11:00:00Z',
    created_at: '2026-05-30T11:00:00Z',
  },
  {
    id: 'v-1007', dealer_id: 'd-001', status: 'available',
    make: 'Tesla', model: 'Model S Plaid', year: 2024,
    body_type: 'Sedan',
    mileage_km: 4_500,
    engine_type: 'Tri-motor', fuel_type: 'Electric',
    transmission: 'Single-speed', drive_type: 'AWD',
    horsepower: 1020,
    exterior_color: 'Pearl White', interior_color: 'Cream',
    price_aed: 395_000,
    title: '2024 Tesla Model S Plaid',
    primary_image_url: IMG('photo-1617531653332-bd46c24f2068'),
    ai_confidence: 0.94,
    listed_at: '2026-06-08T11:00:00Z',
    created_at: '2026-06-08T11:00:00Z',
  },
  {
    id: 'v-1008', dealer_id: 'd-001', status: 'in_transit',
    make: 'Lexus', model: 'LX 600', year: 2023,
    body_type: 'SUV',
    mileage_km: 19_800,
    engine_type: 'V6 Twin Turbo', fuel_type: 'Petrol',
    transmission: 'Automatic', drive_type: 'AWD',
    horsepower: 409,
    exterior_color: 'Sonic Silver', interior_color: 'Black',
    price_aed: 460_000,
    title: '2023 Lexus LX 600',
    primary_image_url: IMG('photo-1494976388531-d1058494cdd8'),
    ai_confidence: 0.93,
    listed_at: '2026-06-05T11:00:00Z',
    created_at: '2026-06-05T11:00:00Z',
  },
];

export const MOCK_LEADS: Lead[] = [
  {
    id: 'l-1', dealer_id: 'd-001', vehicle_id: 'v-1002',
    vehicle: {
      id: 'v-1002', make: 'BMW', model: 'X7', year: 2024,
      primary_image_url: MOCK_VEHICLES[1].primary_image_url,
    },
    name: 'Ahmed Khalid', email: 'ahmed.k@example.com', phone: '+971 50 123 4567',
    country: 'AE', stage: 'qualified', source: 'WhatsApp', priority: 'high',
    notes: 'Wants to inspect Saturday morning. Cash buyer.',
    created_at: '2026-06-15T08:30:00Z',
    last_contact_at: '2026-06-17T09:00:00Z',
  },
  {
    id: 'l-2', dealer_id: 'd-001', vehicle_id: 'v-1001',
    vehicle: {
      id: 'v-1001', make: 'Toyota', model: 'Land Cruiser', year: 2023,
      primary_image_url: MOCK_VEHICLES[0].primary_image_url,
    },
    name: 'Marie Dubois', email: 'm.dubois@example.com', phone: '+33 6 12 34 56 78',
    country: 'FR', stage: 'negotiating', source: 'Website', priority: 'high',
    notes: 'Asking export pricing to France.',
    created_at: '2026-06-14T08:30:00Z',
  },
  {
    id: 'l-3', dealer_id: 'd-001', vehicle_id: 'v-1004',
    vehicle: {
      id: 'v-1004', make: 'Porsche', model: '911 Carrera S', year: 2023,
      primary_image_url: MOCK_VEHICLES[3].primary_image_url,
    },
    name: 'Liang Wei', email: 'liang.w@example.com',
    country: 'CN', stage: 'new', source: 'Marketplace', priority: 'medium',
    notes: '',
    created_at: '2026-06-17T05:00:00Z',
  },
  {
    id: 'l-4', dealer_id: 'd-001',
    name: 'John Carter', email: 'jcarter@example.com', phone: '+44 7700 900123',
    country: 'GB', stage: 'contacted', source: 'Phone', priority: 'low',
    notes: 'Looking for a 7-seat SUV.',
    created_at: '2026-06-13T13:30:00Z',
  },
  {
    id: 'l-5', dealer_id: 'd-001', vehicle_id: 'v-1005',
    vehicle: {
      id: 'v-1005', make: 'Range Rover', model: 'Autobiography LWB', year: 2024,
      primary_image_url: MOCK_VEHICLES[4].primary_image_url,
    },
    name: 'Fatima Said', email: 'fatima@example.com',
    country: 'OM', stage: 'won', source: 'Referral', priority: 'high',
    notes: 'Closed deal — delivery booked.',
    created_at: '2026-06-02T13:30:00Z',
  },
];

export const MOCK_STATS: DashboardStats = {
  total_stock: 86,
  available: 62,
  reserved: 9,
  sold_this_month: 11,
  revenue_this_month: 6_245_000,
  avg_days_in_stock: 23,
  leads_open: 41,
  leads_won_rate: 0.27,
  views_this_week: 12_480,
};

export const MOCK_SALES: SalesPoint[] = Array.from({ length: 30 }).map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (29 - i));
  const sold = Math.max(0, Math.round(2 + Math.sin(i / 3) * 1.5 + Math.random() * 2));
  return {
    date: d.toISOString().slice(0, 10),
    sold,
    revenue: sold * (180_000 + Math.round(Math.random() * 200_000)),
  };
});

export const MOCK_INVENTORY_BY_MAKE: InventoryByMakePoint[] = [
  { make: 'Toyota', count: 18 },
  { make: 'BMW', count: 14 },
  { make: 'Mercedes', count: 12 },
  { make: 'Range Rover', count: 9 },
  { make: 'Porsche', count: 7 },
  { make: 'Audi', count: 6 },
  { make: 'Lexus', count: 8 },
  { make: 'Tesla', count: 5 },
  { make: 'Other', count: 7 },
];

export const MOCK_AI_VEHICLE: AIVehicleData = {
  make: 'Toyota', model: 'Land Cruiser', year: 2023, trim: 'GR Sport',
  body_type: 'SUV', exterior_color: 'Black', interior_color: 'Tan',
  engine_type: 'V6 Twin Turbo', fuel_type: 'Petrol',
  transmission: 'Automatic', drive_type: 'AWD',
  horsepower: 415, vin: 'JTMHY7AJ5N4123456', confidence: 0.96,
  ai_suggested_price: 420_000, ai_min_price: 395_000, ai_max_price: 445_000,
  title: '2023 Toyota Land Cruiser GR Sport — full options',
  description:
    'Pristine Land Cruiser GR Sport, fully optioned, single owner. GCC specifications, full service history at official Toyota.',
  seo_keywords: ['land cruiser gcc', 'toyota gr sport dubai', 'used 4x4 dubai'],
  features: ['360° Camera', 'Heated & Ventilated Seats', 'Adaptive Cruise', 'HUD', 'Premium Sound'],
  processing_time_s: 1.8,
};

// ─── Market comparison generator ──────────────────────────────
const SOURCES = ['dubizzle', 'autotrader.ae', 'carswitch', 'cars24.ae', 'dealer-network'];

/**
 * Build a realistic market comparison for any vehicle.
 * Returns deterministic-ish data based on the make/model/year hash so
 * the same vehicle always shows the same comparison.
 */
export function buildMarketComparison(
  base: Partial<Vehicle> & { make?: string; model?: string; year?: number; price_aed?: number },
  count = 24,
): MarketComparison {
  const center =
    base.ai_suggested_price ??
    base.price_aed ??
    420_000;
  // Pseudo-random but stable for a given vehicle
  const seedStr = `${base.make}|${base.model}|${base.year}|${center}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const spread = center * 0.18;
  const prices: number[] = [];
  const similar: MarketListing[] = [];
  for (let i = 0; i < count; i++) {
    // Bell-ish around center
    const u1 = rng(); const u2 = rng();
    const gauss = Math.sqrt(-2 * Math.log(u1 || 0.001)) * Math.cos(2 * Math.PI * u2);
    const price = Math.round(center + gauss * (spread / 2));
    prices.push(price);
    similar.push({
      id: `m-${i}`,
      make: base.make || '',
      model: base.model || '',
      year: (base.year || 2023) + (Math.round(rng() * 2) - 1),
      trim: base.trim,
      mileage_km: Math.round(10_000 + rng() * 90_000),
      price_aed: price,
      source: SOURCES[Math.floor(rng() * SOURCES.length)],
      age_days: Math.round(rng() * 90),
    });
  }
  const sorted = [...prices].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const avg = Math.round(prices.reduce((s, n) => s + n, 0) / prices.length);
  const median = sorted[Math.floor(sorted.length / 2)];
  const p25 = sorted[Math.floor(sorted.length * 0.25)];
  const p75 = sorted[Math.floor(sorted.length * 0.75)];

  // Histogram — 8 buckets
  const buckets = 8;
  const step = (max - min) / buckets || 1;
  const histogram = Array.from({ length: buckets }).map((_, b) => {
    const bMin = Math.round(min + b * step);
    const bMax = Math.round(min + (b + 1) * step);
    return {
      bucket_min: bMin,
      bucket_max: bMax,
      count: prices.filter(p => p >= bMin && (b === buckets - 1 ? p <= bMax : p < bMax)).length,
    };
  });

  return {
    count,
    min, max, avg, median, p25, p75,
    ai_suggested: base.ai_suggested_price ?? Math.round(avg * 0.98),
    ai_min: base.ai_min_price ?? Math.round(p25 ?? avg * 0.92),
    ai_max: base.ai_max_price ?? Math.round(p75 ?? avg * 1.06),
    histogram,
    similar: similar.sort((a, b) => a.price_aed - b.price_aed),
  };
}
