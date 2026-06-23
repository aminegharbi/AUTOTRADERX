/**
 * AutoTradeX — Live importer for the curated Dubai dataset.
 *
 * Reads `output/dealers_dubai_real.json` and upserts the rows directly into
 * a running PostgreSQL via DATABASE_URL. Use this when the DB is already
 * created (the SQL seed only runs on a fresh container).
 *
 * Usage:
 *   # against the docker dev DB
 *   $env:DATABASE_URL = "postgresql://atx:atx_dev_pass@localhost:5432/autotraderx"
 *   node import-real.js
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pkg from 'pg';

const { Pool } = pkg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INPUT = path.join(__dirname, 'output', 'dealers_dubai_real.json');

const SQL = `
INSERT INTO dealers (
  company_name, free_zone, dealer_type, description,
  phone, whatsapp, email, website, address,
  lat, lng, languages, specialties, export_destinations,
  subscription_tier, is_verified, is_active,
  google_place_id, google_maps_url,
  created_at, updated_at
) VALUES (
  $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,true,$17,$18,NOW(),NOW()
)
ON CONFLICT (google_place_id) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  free_zone = EXCLUDED.free_zone,
  dealer_type = EXCLUDED.dealer_type,
  description = EXCLUDED.description,
  phone = EXCLUDED.phone,
  whatsapp = EXCLUDED.whatsapp,
  email = EXCLUDED.email,
  website = EXCLUDED.website,
  address = EXCLUDED.address,
  lat = EXCLUDED.lat,
  lng = EXCLUDED.lng,
  languages = EXCLUDED.languages,
  specialties = EXCLUDED.specialties,
  export_destinations = EXCLUDED.export_destinations,
  subscription_tier = EXCLUDED.subscription_tier,
  is_verified = EXCLUDED.is_verified,
  google_maps_url = EXCLUDED.google_maps_url,
  updated_at = NOW()
RETURNING id, company_name, (xmax = 0) AS inserted;
`;

function buildAddress(d) {
  const parts = [];
  if (d.showroom_number) parts.push(`Showroom ${d.showroom_number}`);
  if (d.address) parts.push(d.address);
  if (d.po_box) parts.push(`P.O. Box ${d.po_box}`);
  return parts.join(' — ');
}

function buildDescription(d) {
  const lines = [];
  if (d.notes) lines.push(d.notes);
  if (d.brands?.length) lines.push(`Brands: ${d.brands.join(', ')}.`);
  if (d.years_in_business) lines.push(`Years in business: ${d.years_in_business}.`);
  if (d.established) lines.push(`Established: ${d.established}.`);
  if (d.source) lines.push(`Source: ${d.source}.`);
  return lines.join(' ') || null;
}

function normalizeDealerType(t) {
  const valid = new Set([
    'dealer','exporter','dealer_exporter','broker','official_distributor','regional_hq',
  ]);
  return valid.has(t) ? t : 'dealer';
}

function subscriptionTier(d) {
  if (d.dealer_type === 'official_distributor' || d.dealer_type === 'regional_hq') return 'enterprise';
  if (d.is_verified) return 'pro';
  return 'basic';
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ Please set DATABASE_URL (e.g. postgresql://atx:atx_dev_pass@localhost:5432/autotraderx)');
    process.exit(1);
  }

  const raw = await fs.readFile(INPUT, 'utf8');
  const data = JSON.parse(raw);
  const dealers = data.dealers || [];
  console.log(`\n🗃️  AutoTradeX — Live import (${dealers.length} dealers)\n`);

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();

  // Make sure schema can accept us
  await client.query(`
    ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255) UNIQUE;
    ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_maps_url VARCHAR(500);
    ALTER TABLE dealers ADD COLUMN IF NOT EXISTS dealer_type     VARCHAR(30) DEFAULT 'dealer';
    ALTER TABLE dealers ADD COLUMN IF NOT EXISTS description     TEXT;
  `);

  let inserted = 0;
  let updated  = 0;
  let failed   = 0;

  for (const d of dealers) {
    const placeId = `dubai-real-${String(d.id).padStart(4, '0')}`;
    const mapsUrl = d.lat && d.lng ? `https://maps.google.com/?q=${d.lat},${d.lng}` : null;
    try {
      const res = await client.query(SQL, [
        d.company_name,
        d.free_zone || 'Dubai Free Zone',
        normalizeDealerType(d.dealer_type),
        buildDescription(d),
        d.phone || null,
        d.whatsapp || null,
        d.email || null,
        d.website || null,
        buildAddress(d) || null,
        d.lat ?? null,
        d.lng ?? null,
        d.languages?.length ? d.languages : ['en','ar'],
        d.specialties?.length ? d.specialties : null,
        d.export_destinations?.length ? d.export_destinations : null,
        subscriptionTier(d),
        !!d.is_verified,
        placeId,
        mapsUrl,
      ]);
      if (res.rows[0]?.inserted) inserted++; else updated++;
    } catch (err) {
      failed++;
      console.error(`  ⚠️  ${d.company_name}: ${err.message}`);
    }
  }

  console.log(`\n✅ Done — ${inserted} inserted, ${updated} updated, ${failed} failed.\n`);

  client.release();
  await pool.end();
}

main().catch(err => {
  console.error('💥', err);
  process.exit(1);
});
