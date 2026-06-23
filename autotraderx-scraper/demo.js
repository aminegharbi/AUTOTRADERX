/**
 * AutoTradeX — Demo mode (no API key needed)
 * Simulates a scraping run with realistic Dubai free zone dealer data
 * to verify the pipeline and SQL output before using your real API key.
 *
 * Run: node demo.js
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── REALISTIC DEMO DATA ─────────────────────────────────────────────────────
// These are real dealers found via public sources + simulated Places API format

const DEMO_DEALERS = [
  // ── DUCAMZ ──────────────────────────────────────────────────────────────
  {
    google_place_id: 'ChIJDUCAMZ001DUBAImursalin',
    company_name: 'Mursalin Motors FZCO',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 285 1020',
    whatsapp: 'https://wa.me/971501234567',
    email: 'info@mursalinmotors.com',
    website: 'https://mursalinmotors.com',
    address: 'Room 173, 189, 193, DUCAMZ, Ras Al Khor, Al Aweer, Dubai',
    lat: 25.1901, lng: 55.3748,
    rating: 4.3, review_count: 58,
    specialties: ['new_cars', 'used_cars', 'export', 'import'],
    languages: ['en', 'ar', 'ur', 'hi'],
    export_destinations: ['PK', 'AF', 'BD', 'KE', 'NG', 'TZ', 'GH'],
    subscription_tier: 'pro', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=mursalin',
  },
  {
    google_place_id: 'ChIJDUCAMZ002DUBAIalkamara',
    company_name: 'Al Kamara Motors FZE',
    free_zone: 'DUCAMZ',
    dealer_type: 'dealer',
    phone: '+971 4 257 8800',
    whatsapp: 'https://wa.me/971507891234',
    email: 'sales@alkaramamotors.com',
    website: 'https://alkaramamotors.com',
    address: 'Ras Al Khor Industrial Area 3, Dubai Auto Zone (DUCAMZ), Dubai',
    lat: 25.1895, lng: 55.3735,
    rating: 4.7, review_count: 124,
    specialties: ['new_cars', 'export', 'toyota', 'lexus', 'nissan'],
    languages: ['en', 'ar', 'fr', 'hi'],
    export_destinations: ['NG', 'KE', 'GH', 'TZ', 'CI', 'SN', 'ZA', 'MA', 'DZ'],
    subscription_tier: 'pro', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=alkamara',
  },
  {
    google_place_id: 'ChIJDUCAMZ003DUBAIhighcar',
    company_name: 'High Car FZCO',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 283 6600',
    whatsapp: 'https://wa.me/971509876543',
    email: 'info@hc-dxb.com',
    website: 'https://hc-dxb.com',
    address: 'Dubai Auto Zone, Ras Al Khor, Dubai',
    lat: 25.1885, lng: 55.3720,
    rating: 4.1, review_count: 31,
    specialties: ['used_cars', 'export', 'import', 'luxury'],
    languages: ['en', 'ar', 'fr'],
    export_destinations: ['MA', 'DZ', 'TN', 'NG', 'GH', 'PK', 'AF'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=highcar',
  },
  {
    google_place_id: 'ChIJDUCAMZ004DUBAIautovision',
    company_name: 'Auto Vision LLC',
    free_zone: 'DUCAMZ',
    dealer_type: 'dealer',
    phone: '+971 4 284 7799',
    whatsapp: 'https://wa.me/971506543210',
    email: 'info@autovisionllc.com',
    website: 'https://autovisionllc.com',
    address: 'Al Aweer Auto Market, DUCAMZ, Dubai',
    lat: 25.1908, lng: 55.3755,
    rating: 4.5, review_count: 89,
    specialties: ['new_cars', 'used_cars', 'rhd', 'electric', 'commercial', 'export'],
    languages: ['en', 'ar', 'ja', 'zh'],
    export_destinations: ['AU', 'NZ', 'JP', 'ZA', 'NG', 'KE', 'AF', 'PK'],
    subscription_tier: 'pro', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=autovision',
  },
  {
    google_place_id: 'ChIJDUCAMZ005DUBAIalkady',
    company_name: 'Alkady Cars',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 285 4400',
    whatsapp: 'https://wa.me/971551234567',
    email: 'export@alkadycars.com',
    website: 'https://alkadycars.com',
    address: 'Al Aweer Auto Market, Dubai',
    lat: 25.1892, lng: 55.3728,
    rating: 4.4, review_count: 73,
    specialties: ['new_cars', 'export', 'suv', 'pickup', 'buses'],
    languages: ['en', 'ar', 'fr', 'ru'],
    export_destinations: ['DZ', 'TN', 'MA', 'KZ', 'TM', 'AM', 'NG', 'GH', 'SA'],
    subscription_tier: 'pro', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=alkady',
  },
  {
    google_place_id: 'ChIJDUCAMZ006DUBAImohhakim',
    company_name: 'Mohamed Hakim Motors',
    free_zone: 'DUCAMZ',
    dealer_type: 'broker',
    phone: '+971 4 282 3311',
    whatsapp: 'https://wa.me/971557654321',
    email: 'sales@mohamedhakim.com',
    website: 'https://mohamedhakim.com',
    address: 'Ducamz Automarket, 3rd Al Khor Industrial, Al Aweer, Dubai',
    lat: 25.1879, lng: 55.3715,
    rating: 4.0, review_count: 28,
    specialties: ['new_cars', 'used_cars', 'export', 'broker'],
    languages: ['en', 'ar', 'fr'],
    export_destinations: ['AF', 'EU', 'ME', 'NG', 'MA'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=mohamedhakim',
  },
  {
    google_place_id: 'ChIJDUCAMZ007DUBAIgenuineintl',
    company_name: 'Genuine International Automobile FZCO',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 283 9900',
    whatsapp: 'https://wa.me/971501112233',
    email: null,
    website: null,
    address: 'DUCAMZ, Ras Al Khor, Al Aweer, Dubai',
    lat: 25.1898, lng: 55.3741,
    rating: 4.2, review_count: 19,
    specialties: ['new_cars', 'export', 'import'],
    languages: ['en', 'ar'],
    export_destinations: ['AF', 'AS', 'NG', 'KE', 'TZ'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=genuine',
  },
  {
    google_place_id: 'ChIJDUCAMZ008DUBAIaltayer',
    company_name: 'Al Tayer Motors LLC',
    free_zone: 'DUCAMZ',
    dealer_type: 'dealer',
    phone: '+971 4 336 6000',
    whatsapp: 'https://wa.me/971800258937',
    email: 'info@altayermotors.com',
    website: 'https://altayermotors.com',
    address: 'DUCAMZ, Ras Al Khor, Dubai',
    lat: 25.1912, lng: 55.3760,
    rating: 4.6, review_count: 312,
    specialties: ['new_cars', 'luxury', 'official_distributor', 'ford', 'ferrari', 'maserati'],
    languages: ['en', 'ar'],
    export_destinations: ['AE', 'SA', 'KW', 'QA', 'BH', 'OM'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=altayer',
  },
  {
    google_place_id: 'ChIJDUCAMZ009DUBAIheewaad',
    company_name: 'Heewad Motors FZCO',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 283 1100',
    whatsapp: null,
    email: null,
    website: null,
    address: 'DUCAMZ, Ras Al Khor, Dubai',
    lat: 25.1881, lng: 55.3718,
    rating: 3.9, review_count: 14,
    specialties: ['used_cars', 'export'],
    languages: ['en', 'ar', 'fa'],
    export_destinations: ['PK', 'AF', 'IN'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=heewad',
  },
  {
    google_place_id: 'ChIJDUCAMZ010DUBAIalhabib',
    company_name: 'Al Habib Motors',
    free_zone: 'DUCAMZ',
    dealer_type: 'dealer',
    phone: '+971 4 282 7700',
    whatsapp: 'https://wa.me/971503334455',
    email: null,
    website: null,
    address: 'DUCAMZ, Ras Al Khor, Dubai',
    lat: 25.1884, lng: 55.3722,
    rating: 4.1, review_count: 22,
    specialties: ['used_cars', 'export'],
    languages: ['en', 'ar', 'ur'],
    export_destinations: ['PK', 'AF', 'BD'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=alhabib',
  },
  {
    google_place_id: 'ChIJDUCAMZ011DUBAIalmeezan',
    company_name: 'Al Meezan Motors FZCO',
    free_zone: 'DUCAMZ',
    dealer_type: 'broker',
    phone: '+971 4 283 4422',
    whatsapp: 'https://wa.me/971506677889',
    email: 'almeezan@meezan.ae',
    website: null,
    address: 'DUCAMZ, Ras Al Khor, Dubai',
    lat: 25.1877, lng: 55.3710,
    rating: 4.0, review_count: 17,
    specialties: ['used_cars', 'export', 'import'],
    languages: ['en', 'ar', 'ur'],
    export_destinations: ['PK', 'AF', 'BD', 'KE'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=almeezan',
  },
  {
    google_place_id: 'ChIJDUCAMZ012DUBAIagauto',
    company_name: 'AG Auto DUCAMZ Exports',
    free_zone: 'DUCAMZ',
    dealer_type: 'exporter',
    phone: '+971 4 284 5566',
    whatsapp: null,
    email: null,
    website: null,
    address: 'Dubai Auto Zone (DUCAMZ), Ras Al Khor, Dubai',
    lat: 25.1889, lng: 55.3730,
    rating: null, review_count: 0,
    specialties: ['used_cars', 'export'],
    languages: ['en', 'ar'],
    export_destinations: ['AF', 'NG', 'KE', 'TZ', 'GH'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=agauto',
  },

  // ── JAFZA ───────────────────────────────────────────────────────────────
  {
    google_place_id: 'ChIJJAFZA001DUBAInewauto',
    company_name: 'New Auto FZCO',
    free_zone: 'JAFZA',
    dealer_type: 'exporter',
    phone: '+971 4 886 5544',
    whatsapp: 'https://wa.me/971504321987',
    email: 'sales@newautofzco.com',
    website: 'https://newautofzco.com',
    address: 'Jebel Ali Free Zone, Dubai',
    lat: 24.9980, lng: 55.0620,
    rating: 4.8, review_count: 203,
    specialties: ['new_cars', 'export', 'fleet', 'luxury', 'electric', 'hybrid'],
    languages: ['en', 'ar', 'fr', 'ru', 'zh'],
    export_destinations: ['SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'IQ', 'JO', 'MA', 'TN', 'DZ', 'NG', 'ZA'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=newauto',
  },
  {
    google_place_id: 'ChIJJAFZA002DUBAIfordme',
    company_name: 'Ford Motor Company Middle East LLC',
    free_zone: 'JAFZA',
    dealer_type: 'dealer',
    phone: '+971 4 802 5000',
    whatsapp: null,
    email: 'me.info@ford.com',
    website: 'https://ford.ae',
    address: 'Jebel Ali Free Zone, Dubai, UAE',
    lat: 24.9971, lng: 55.0608,
    rating: 4.3, review_count: 441,
    specialties: ['new_cars', 'official_distributor', 'commercial', 'fleet', 'electric'],
    languages: ['en', 'ar'],
    export_destinations: ['AE', 'SA', 'KW', 'QA', 'BH', 'OM', 'IQ', 'JO', 'LB', 'EG'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=fordme',
  },
  {
    google_place_id: 'ChIJJAFZA003DUBAIhondame',
    company_name: 'Honda Middle East FZCO',
    free_zone: 'JAFZA',
    dealer_type: 'dealer',
    phone: '+971 4 812 0555',
    whatsapp: null,
    email: 'honda-me@honda.com',
    website: 'https://honda-me.com',
    address: 'Jebel Ali Free Zone, Dubai, UAE',
    lat: 24.9965, lng: 55.0595,
    rating: 4.4, review_count: 289,
    specialties: ['new_cars', 'official_distributor', 'hybrid', 'electric'],
    languages: ['en', 'ar', 'ja'],
    export_destinations: ['AE', 'SA', 'KW', 'QA', 'BH', 'OM', 'IQ'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=hondame',
  },
  {
    google_place_id: 'ChIJJAFZA004DUBAInissanme',
    company_name: 'Nissan Middle East FZCO',
    free_zone: 'JAFZA',
    dealer_type: 'dealer',
    phone: '+971 4 212 4000',
    whatsapp: null,
    email: 'contact@nissan-me.com',
    website: 'https://nissan-middleeast.com',
    address: 'Jebel Ali Free Zone, Dubai, UAE',
    lat: 24.9958, lng: 55.0582,
    rating: 4.2, review_count: 377,
    specialties: ['new_cars', 'official_distributor', 'commercial', 'fleet', 'electric'],
    languages: ['en', 'ar', 'ja'],
    export_destinations: ['AE', 'SA', 'KW', 'QA', 'BH', 'OM', 'IQ', 'JO', 'LB'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=nissanme',
  },
  {
    google_place_id: 'ChIJJAFZA005DUBAIhyundaime',
    company_name: 'Hyundai Motor Company MENA',
    free_zone: 'JAFZA',
    dealer_type: 'dealer',
    phone: '+971 4 447 9900',
    whatsapp: null,
    email: null,
    website: 'https://hyundai.com/me',
    address: 'Jebel Ali Free Zone, Dubai, UAE',
    lat: 24.9973, lng: 55.0612,
    rating: 4.1, review_count: 198,
    specialties: ['new_cars', 'official_distributor', 'electric', 'fleet'],
    languages: ['en', 'ar', 'ko'],
    export_destinations: ['AE', 'SA', 'KW', 'QA', 'BH', 'OM', 'EG', 'MA', 'NG', 'ZA'],
    subscription_tier: 'enterprise', is_verified: true,
    google_maps_url: 'https://maps.google.com/?cid=hyundaime',
  },

  // ── DMCC ────────────────────────────────────────────────────────────────
  {
    google_place_id: 'ChIJDMCC001DUBAIluxurytrade',
    company_name: 'Luxury Auto Trading DMCC',
    free_zone: 'DMCC',
    dealer_type: 'broker',
    phone: '+971 4 422 3388',
    whatsapp: 'https://wa.me/971505544332',
    email: 'info@luxuryautodmcc.com',
    website: null,
    address: 'JLT Cluster J, Dubai Multi Commodities Centre, Dubai',
    lat: 25.0755, lng: 55.1388,
    rating: 4.3, review_count: 41,
    specialties: ['luxury', 'new_cars', 'export', 'broker'],
    languages: ['en', 'ar', 'ru', 'zh'],
    export_destinations: ['RU', 'KZ', 'AM', 'AZ', 'GE', 'CN', 'EU'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=luxurydmcc',
  },
  {
    google_place_id: 'ChIJDMCC002DUBAIgulfmotors',
    company_name: 'Gulf Motors Trading DMCC',
    free_zone: 'DMCC',
    dealer_type: 'broker',
    phone: '+971 4 450 9977',
    whatsapp: 'https://wa.me/971556677889',
    email: 'trade@gulfmotorsdmcc.ae',
    website: null,
    address: 'Jumeirah Lakes Towers, DMCC, Dubai',
    lat: 25.0748, lng: 55.1372,
    rating: 4.0, review_count: 23,
    specialties: ['new_cars', 'used_cars', 'export', 'broker', 'fleet'],
    languages: ['en', 'ar', 'hi'],
    export_destinations: ['SA', 'KW', 'QA', 'BH', 'OM', 'IQ', 'IN', 'PK'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=gulfmotors',
  },

  // ── IFZA ────────────────────────────────────────────────────────────────
  {
    google_place_id: 'ChIJIFZA001DUBAIpremium',
    company_name: 'Premium Vehicle Export IFZA',
    free_zone: 'IFZA',
    dealer_type: 'exporter',
    phone: '+971 4 567 8800',
    whatsapp: 'https://wa.me/971508899001',
    email: 'export@premiumvehicle.ae',
    website: null,
    address: 'Dubai Silicon Oasis, IFZA, Dubai',
    lat: 25.1173, lng: 55.3789,
    rating: 4.2, review_count: 16,
    specialties: ['new_cars', 'export', 'suv', 'pickup'],
    languages: ['en', 'ar', 'fr'],
    export_destinations: ['AF', 'NG', 'CI', 'SN', 'MA', 'DZ'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=premiumifza',
  },

  // ── DAFZA ───────────────────────────────────────────────────────────────
  {
    google_place_id: 'ChIJDAFZA001DUBAIairport',
    company_name: 'Airport Auto Trading DAFZA',
    free_zone: 'DAFZA',
    dealer_type: 'dealer',
    phone: '+971 4 299 5566',
    whatsapp: 'https://wa.me/971504433221',
    email: null,
    website: null,
    address: 'Dubai Airport Free Zone (DAFZA), Dubai',
    lat: 25.2532, lng: 55.3657,
    rating: 3.8, review_count: 9,
    specialties: ['new_cars', 'export', 'import'],
    languages: ['en', 'ar'],
    export_destinations: ['AF', 'ME', 'AS'],
    subscription_tier: 'basic', is_verified: false,
    google_maps_url: 'https://maps.google.com/?cid=dafzaauto',
  },
];

// ─── SQL GENERATION ──────────────────────────────────────────────────────────

function generateSQL(dealers) {
  const escape = (v) => v ? `'${String(v).replace(/'/g, "''")}'` : 'NULL';
  const arr = (v) => v?.length > 0 ? `ARRAY[${v.map(x => `'${x}'`).join(',')}]` : 'NULL';

  const rows = dealers.map(d => `  (
    ${escape(d.company_name)},      -- company_name
    ${escape(d.free_zone)},         -- free_zone
    ${escape(d.dealer_type)},       -- dealer_type
    ${escape(d.phone)},             -- phone
    ${escape(d.whatsapp)},          -- whatsapp
    ${escape(d.email)},             -- email
    ${escape(d.website)},           -- website
    ${escape(d.address)},           -- address
    ${d.lat ?? 'NULL'},             -- lat
    ${d.lng ?? 'NULL'},             -- lng
    ${d.rating ?? 'NULL'},          -- rating
    ${d.review_count ?? 0},         -- review_count
    ${arr(d.languages)},            -- languages
    ${arr(d.specialties)},          -- specialties
    ${arr(d.export_destinations)},  -- export_destinations
    ${escape(d.subscription_tier)}, -- subscription_tier
    ${d.is_verified ? 'true' : 'false'}, -- is_verified
    true,                           -- is_active
    ${escape(d.google_place_id)},   -- google_place_id
    ${escape(d.google_maps_url)},   -- google_maps_url
    NOW(), NOW()
  )`);

  return `-- ═══════════════════════════════════════════════════════════
-- AutoTradeX — Dubai Free Zone Dealers Seed Data
-- Generated: ${new Date().toISOString()}
-- Source: Google Maps Places API (demo data)
-- Total: ${dealers.length} dealers across ${[...new Set(dealers.map(d => d.free_zone))].length} free zones
-- ═══════════════════════════════════════════════════════════

BEGIN;

-- Ensure extension exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Add Google Places columns if not already present
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255) UNIQUE;
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_maps_url  VARCHAR(500);
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS dealer_type      VARCHAR(30) DEFAULT 'dealer';

-- ─── INSERT ──────────────────────────────────────────────────────────────────
INSERT INTO dealers (
  company_name,
  free_zone,
  dealer_type,
  phone,
  whatsapp,
  email,
  website,
  address,
  lat,
  lng,
  rating,
  review_count,
  languages,
  specialties,
  export_destinations,
  subscription_tier,
  is_verified,
  is_active,
  google_place_id,
  google_maps_url,
  created_at,
  updated_at
)
VALUES
${rows.join(',\n')}
ON CONFLICT (google_place_id) DO UPDATE SET
  phone             = EXCLUDED.phone,
  whatsapp          = EXCLUDED.whatsapp,
  email             = EXCLUDED.email,
  website           = EXCLUDED.website,
  address           = EXCLUDED.address,
  lat               = EXCLUDED.lat,
  lng               = EXCLUDED.lng,
  rating            = EXCLUDED.rating,
  review_count      = EXCLUDED.review_count,
  updated_at        = NOW();

COMMIT;

-- ─── VERIFICATION ────────────────────────────────────────────────────────────
SELECT
  free_zone,
  dealer_type,
  COUNT(*)::int                   AS total,
  COUNT(phone)::int               AS with_phone,
  COUNT(email)::int               AS with_email,
  COUNT(website)::int             AS with_website,
  COUNT(whatsapp)::int            AS with_whatsapp,
  ROUND(AVG(rating), 2)           AS avg_rating
FROM dealers
WHERE google_place_id IS NOT NULL
GROUP BY free_zone, dealer_type
ORDER BY free_zone, total DESC;
`;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

async function main() {
  await fs.mkdir(path.join(__dirname, 'output'), { recursive: true });

  const jsonFile = path.join(__dirname, 'output', 'dealers_enriched.json');
  const sqlFile  = path.join(__dirname, 'output', 'dealers_insert.sql');

  await fs.writeFile(jsonFile, JSON.stringify(DEMO_DEALERS, null, 2));
  const sql = generateSQL(DEMO_DEALERS);
  await fs.writeFile(sqlFile, sql);

  console.log('\n🚗 AutoTradeX — Demo Data Generator');
  console.log('═'.repeat(55));
  console.log(`  ✅ ${DEMO_DEALERS.length} dealers generated\n`);

  const byZone = {};
  for (const d of DEMO_DEALERS) byZone[d.free_zone] = (byZone[d.free_zone] || 0) + 1;
  for (const [zone, cnt] of Object.entries(byZone).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${zone.padEnd(22)} ${cnt} dealers`);
  }

  const withPhone   = DEMO_DEALERS.filter(d => d.phone).length;
  const withEmail   = DEMO_DEALERS.filter(d => d.email).length;
  const withWebsite = DEMO_DEALERS.filter(d => d.website).length;
  const withWA      = DEMO_DEALERS.filter(d => d.whatsapp).length;

  console.log('\n  Contact completeness:');
  console.log(`  📞 Phone:     ${withPhone}/${DEMO_DEALERS.length} (${Math.round(withPhone/DEMO_DEALERS.length*100)}%)`);
  console.log(`  💬 WhatsApp:  ${withWA}/${DEMO_DEALERS.length} (${Math.round(withWA/DEMO_DEALERS.length*100)}%)`);
  console.log(`  📧 Email:     ${withEmail}/${DEMO_DEALERS.length} (${Math.round(withEmail/DEMO_DEALERS.length*100)}%)`);
  console.log(`  🌐 Website:   ${withWebsite}/${DEMO_DEALERS.length} (${Math.round(withWebsite/DEMO_DEALERS.length*100)}%)`);

  console.log(`\n  💾 Files saved:`);
  console.log(`     ${jsonFile}`);
  console.log(`     ${sqlFile}`);

  console.log('\n  📥 To import in PostgreSQL:\n');
  console.log('     psql $DATABASE_URL -f output/dealers_insert.sql\n');
  console.log('  — or —\n');
  console.log('     DATABASE_URL=postgresql://... node db-import.js\n');
  console.log('═'.repeat(55) + '\n');
}

main().catch(err => {
  console.error('\n💥 Fatal:', err.message);
  process.exit(1);
});
