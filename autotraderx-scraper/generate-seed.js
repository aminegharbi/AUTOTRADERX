/**
 * AutoTradeX — Real Dubai Dealers Seed Generator
 *
 * Reads `output/dealers_dubai_real.json` (curated dataset) and emits a
 * deterministic SQL file that can be loaded automatically by Postgres
 * (via docker-entrypoint-initdb.d) or applied manually with `psql -f`.
 *
 * Usage:
 *   node generate-seed.js
 *
 * Output:
 *   ../autotraderx-docker/infrastructure/postgres/02_seed_dealers_real.sql
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const INPUT  = path.join(__dirname, 'output', 'dealers_dubai_real.json');
const OUTPUT = path.resolve(
  __dirname,
  '..',
  'autotraderx-docker',
  'infrastructure',
  'postgres',
  '02_seed_dealers_real.sql',
);

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Escape a string for SQL single-quoted literals (doubles single quotes). */
function q(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}

/** Number or NULL. */
function n(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  return Number(v);
}

/** Boolean or NULL. */
function b(v) {
  if (v === null || v === undefined) return 'NULL';
  return v ? 'true' : 'false';
}

/** Array of strings → SQL ARRAY[...] literal (or NULL). */
function arr(values, max = 50) {
  if (!Array.isArray(values) || values.length === 0) return 'NULL';
  const items = values
    .filter(Boolean)
    .map(v => String(v).slice(0, max))
    .map(v => `'${v.replace(/'/g, "''")}'`);
  if (items.length === 0) return 'NULL';
  return `ARRAY[${items.join(',')}]`;
}

/** Build the address string from parts. */
function buildAddress(d) {
  const parts = [];
  if (d.showroom_number) parts.push(`Showroom ${d.showroom_number}`);
  if (d.address) parts.push(d.address);
  if (d.po_box) parts.push(`P.O. Box ${d.po_box}`);
  return parts.join(' — ');
}

/** Compose a rich description from notes + brands + years + source. */
function buildDescription(d) {
  const lines = [];
  if (d.notes) lines.push(d.notes);
  if (d.brands?.length) lines.push(`Brands: ${d.brands.join(', ')}.`);
  if (d.years_in_business) lines.push(`Years in business: ${d.years_in_business}.`);
  if (d.established) lines.push(`Established: ${d.established}.`);
  if (d.source) lines.push(`Source: ${d.source}.`);
  return lines.join(' ');
}

/** Whitelist the dealer_type to the values used in our app. */
function normalizeDealerType(t) {
  const valid = new Set([
    'dealer',
    'exporter',
    'dealer_exporter',
    'broker',
    'official_distributor',
    'regional_hq',
  ]);
  if (!t) return 'dealer';
  return valid.has(t) ? t : 'dealer';
}

/** Build a stable synthetic google_place_id from the dataset id. */
function stablePlaceId(d) {
  return `dubai-real-${String(d.id).padStart(4, '0')}`;
}

/** Derive a reasonable subscription tier from verification. */
function subscriptionTier(d) {
  if (d.dealer_type === 'official_distributor' || d.dealer_type === 'regional_hq') return 'enterprise';
  if (d.is_verified) return 'pro';
  return 'basic';
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main() {
  const raw = await fs.readFile(INPUT, 'utf8');
  const data = JSON.parse(raw);
  const dealers = data.dealers || [];

  if (!Array.isArray(dealers) || dealers.length === 0) {
    throw new Error('No dealers found in dataset.');
  }

  const meta = data.metadata || {};
  const header = `-- ═══════════════════════════════════════════════════════════════
-- AutoTradeX Dubai — Real Free-Zone Dealers Seed
-- Source dataset : ${meta.title || 'Dubai Free Zone Automotive Dealers'}
-- Generated at   : ${new Date().toISOString()}
-- Dealers        : ${dealers.length}
-- Zones covered  : ${(meta.zones_covered || []).join(', ')}
--
-- Loaded automatically on Postgres first start because the file lives in
-- /docker-entrypoint-initdb.d/. Idempotent thanks to ON CONFLICT (google_place_id).
-- ═══════════════════════════════════════════════════════════════
BEGIN;

CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Make sure the columns used as conflict targets exist (the main init.sql
-- already creates them; this is a safety net for older installs).
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255) UNIQUE;
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_maps_url VARCHAR(500);
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS dealer_type     VARCHAR(30) DEFAULT 'dealer';
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS description     TEXT;

-- ─── Bulk upsert ──────────────────────────────────────────────
INSERT INTO dealers (
  company_name, free_zone, dealer_type, description,
  phone, whatsapp, email, website, address,
  lat, lng, languages, specialties, export_destinations,
  subscription_tier, is_verified, is_active,
  google_place_id, google_maps_url,
  created_at, updated_at
) VALUES
`;

  const rows = dealers.map(d => {
    const placeId    = stablePlaceId(d);
    const address    = buildAddress(d);
    const description = buildDescription(d);
    const mapsUrl =
      d.lat && d.lng
        ? `https://maps.google.com/?q=${d.lat},${d.lng}`
        : null;

    return `  (
    ${q(d.company_name)},
    ${q(d.free_zone || 'Dubai Free Zone')},
    ${q(normalizeDealerType(d.dealer_type))},
    ${q(description || null)},
    ${q(d.phone)},
    ${q(d.whatsapp)},
    ${q(d.email)},
    ${q(d.website)},
    ${q(address)},
    ${n(d.lat)},
    ${n(d.lng)},
    ${arr(d.languages, 10)},
    ${arr(d.specialties, 50)},
    ${arr(d.export_destinations, 3)},
    ${q(subscriptionTier(d))},
    ${b(d.is_verified)},
    true,
    ${q(placeId)},
    ${q(mapsUrl)},
    NOW(), NOW()
  )`;
  });

  const footer = `
ON CONFLICT (google_place_id) DO UPDATE SET
  company_name        = EXCLUDED.company_name,
  free_zone           = EXCLUDED.free_zone,
  dealer_type         = EXCLUDED.dealer_type,
  description         = EXCLUDED.description,
  phone               = EXCLUDED.phone,
  whatsapp            = EXCLUDED.whatsapp,
  email               = EXCLUDED.email,
  website             = EXCLUDED.website,
  address             = EXCLUDED.address,
  lat                 = EXCLUDED.lat,
  lng                 = EXCLUDED.lng,
  languages           = EXCLUDED.languages,
  specialties         = EXCLUDED.specialties,
  export_destinations = EXCLUDED.export_destinations,
  subscription_tier   = EXCLUDED.subscription_tier,
  is_verified         = EXCLUDED.is_verified,
  google_maps_url     = EXCLUDED.google_maps_url,
  updated_at          = NOW();

-- Summary
DO $$
DECLARE
  n_total INT;
  n_verified INT;
BEGIN
  SELECT COUNT(*) INTO n_total FROM dealers WHERE google_place_id LIKE 'dubai-real-%';
  SELECT COUNT(*) INTO n_verified FROM dealers WHERE google_place_id LIKE 'dubai-real-%' AND is_verified;
  RAISE NOTICE 'Seeded % real Dubai dealers (% verified)', n_total, n_verified;
END $$;

COMMIT;
`;

  const sql = header + rows.join(',\n') + footer;
  await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
  await fs.writeFile(OUTPUT, sql, 'utf8');
  console.log(`✅ Wrote ${OUTPUT}`);
  console.log(`   ${dealers.length} dealers, ${sql.length.toLocaleString()} bytes`);
}

main().catch(err => {
  console.error('💥', err);
  process.exit(1);
});
