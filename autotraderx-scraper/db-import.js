/**
 * AutoTradeX — DB Import Script
 * Reads enriched dealers JSON → inserts into PostgreSQL
 * Handles upserts, deduplication, and validation
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';
const { Pool } = pkg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENRICHED_FILE = path.join(__dirname, 'output', 'dealers_enriched.json');

// ─── DB CONNECTION ────────────────────────────────────────────────────────────

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
});

// ─── SCHEMA EXTENSION ─────────────────────────────────────────────────────────
// Add google_place_id column to dealers table if not exists

const MIGRATION_SQL = `
-- Add Google Places columns to dealers table
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_place_id VARCHAR(255) UNIQUE;
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS google_maps_url VARCHAR(500);
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS dealer_type VARCHAR(30) DEFAULT 'dealer';
ALTER TABLE dealers ADD COLUMN IF NOT EXISTS is_open BOOLEAN;

-- Index for fast duplicate detection
CREATE INDEX IF NOT EXISTS idx_dealers_google_place_id ON dealers(google_place_id);
CREATE INDEX IF NOT EXISTS idx_dealers_free_zone ON dealers(free_zone);
CREATE INDEX IF NOT EXISTS idx_dealers_dealer_type ON dealers(dealer_type);

-- Full-text search on company name
CREATE INDEX IF NOT EXISTS idx_dealers_name_trgm
  ON dealers USING gin(company_name gin_trgm_ops);
`;

// ─── INSERT LOGIC ─────────────────────────────────────────────────────────────

const INSERT_SQL = `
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
) VALUES (
  $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
  $11, $12, $13, $14, $15, $16, $17, true, $18, $19,
  NOW(), NOW()
)
ON CONFLICT (google_place_id) DO UPDATE SET
  company_name        = EXCLUDED.company_name,
  phone               = EXCLUDED.phone,
  website             = EXCLUDED.website,
  address             = EXCLUDED.address,
  lat                 = EXCLUDED.lat,
  lng                 = EXCLUDED.lng,
  rating              = EXCLUDED.rating,
  review_count        = EXCLUDED.review_count,
  is_open             = EXCLUDED.is_open,
  updated_at          = NOW()
RETURNING id, company_name, (xmax = 0) AS inserted;
`;

// ─── VALIDATION ───────────────────────────────────────────────────────────────

function validateDealer(d) {
  const errors = [];
  if (!d.company_name || d.company_name.trim().length < 2)
    errors.push('missing company_name');
  if (!d.google_place_id)
    errors.push('missing google_place_id');
  if (d.lat && (d.lat < 24 || d.lat > 26))
    errors.push(`lat out of Dubai range: ${d.lat}`);
  if (d.lng && (d.lng < 54 || d.lng > 56))
    errors.push(`lng out of Dubai range: ${d.lng}`);
  return errors;
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🗃️  AutoTradeX — Database Import');
  console.log('━'.repeat(50));

  // Load enriched data
  let dealers;
  try {
    const raw = await fs.readFile(ENRICHED_FILE, 'utf-8');
    dealers = JSON.parse(raw);
    console.log(`  📁 Loaded ${dealers.length} dealers from ${ENRICHED_FILE}`);
  } catch (err) {
    console.error(`  ❌ Could not read ${ENRICHED_FILE}: ${err.message}`);
    console.error('     Run scraper.js first.\n');
    process.exit(1);
  }

  // Connect to DB
  const client = await pool.connect();
  console.log(`  🔌 Connected to PostgreSQL\n`);

  try {
    // Run migration
    console.log('  ⚙️  Running schema migration...');
    await client.query(MIGRATION_SQL);
    console.log('  ✅ Schema ready\n');

    // Batch insert
    let inserted = 0;
    let updated = 0;
    let skipped = 0;
    const errors = [];

    console.log('  📥 Importing dealers...\n');

    for (let i = 0; i < dealers.length; i++) {
      const d = dealers[i];
      const validationErrors = validateDealer(d);

      if (validationErrors.length > 0) {
        skipped++;
        errors.push({ dealer: d.company_name, reason: validationErrors.join(', ') });
        continue;
      }

      try {
        const result = await client.query(INSERT_SQL, [
          d.company_name,
          d.free_zone || 'Dubai Free Zone',
          d.dealer_type || 'dealer',
          d.phone,
          d.whatsapp,
          d.email,
          d.website,
          d.address,
          d.lat,
          d.lng,
          d.rating,
          d.review_count || 0,
          d.languages || ['en', 'ar'],
          d.specialties || ['used_cars'],
          d.export_destinations || [],
          d.subscription_tier || 'basic',
          d.is_verified || false,
          d.google_place_id,
          d.google_maps_url,
        ]);

        if (result.rows[0]?.inserted) inserted++;
        else updated++;

        const pct = Math.round(((i + 1) / dealers.length) * 100);
        const bar = '█'.repeat(Math.floor(pct / 3.33)).padEnd(30, '░');
        process.stdout.write(
          `  [${bar}] ${pct}% — ${inserted} new, ${updated} updated, ${skipped} skipped\r`
        );
      } catch (err) {
        errors.push({ dealer: d.company_name, reason: err.message });
        skipped++;
      }
    }

    console.log('\n');
    console.log('═'.repeat(50));
    console.log('  IMPORT RESULTS');
    console.log('═'.repeat(50));
    console.log(`  ✅ Inserted (new):   ${inserted}`);
    console.log(`  🔄 Updated:          ${updated}`);
    console.log(`  ⏭️  Skipped/errors:   ${skipped}`);
    console.log(`  📊 Total processed:  ${dealers.length}`);

    if (errors.length > 0) {
      console.log('\n  ⚠️  Issues:');
      errors.slice(0, 10).forEach((e) =>
        console.log(`    • ${e.dealer}: ${e.reason}`)
      );
      if (errors.length > 10) console.log(`    ... and ${errors.length - 10} more`);
    }

    // Final stats from DB
    const stats = await client.query(`
      SELECT
        free_zone,
        COUNT(*)::int AS total,
        COUNT(phone)::int AS with_phone,
        COUNT(website)::int AS with_website,
        ROUND(AVG(rating), 2) AS avg_rating
      FROM dealers
      WHERE google_place_id IS NOT NULL
      GROUP BY free_zone
      ORDER BY total DESC
    `);

    console.log('\n  📊 Database stats by free zone:\n');
    console.log(
      '  ' +
      'Free Zone'.padEnd(22) +
      'Total'.padEnd(8) +
      'Phone'.padEnd(8) +
      'Website'.padEnd(10) +
      'Rating'
    );
    console.log('  ' + '─'.repeat(56));
    for (const row of stats.rows) {
      console.log(
        '  ' +
        row.free_zone.padEnd(22) +
        String(row.total).padEnd(8) +
        String(row.with_phone).padEnd(8) +
        String(row.with_website).padEnd(10) +
        (row.avg_rating || '—')
      );
    }
    console.log('═'.repeat(50) + '\n');

    // Save error log
    if (errors.length > 0) {
      const errorFile = path.join(__dirname, 'output', 'import_errors.json');
      await fs.writeFile(errorFile, JSON.stringify(errors, null, 2));
      console.log(`  ⚠️  Error log saved to ${errorFile}`);
    }

    console.log('✅ Import complete!\n');
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('\n💥 Fatal error:', err.message);
  process.exit(1);
});
