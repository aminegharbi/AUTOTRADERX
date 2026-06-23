/**
 * AutoTradeX — Dubai Free Zone Dealer Scraper
 * Uses Google Maps Places API (Text Search + Place Details)
 * Targets: DUCAMZ, JAFZA, DMCC, IFZA, DAFZA automotive dealers
 *
 * API used: Google Maps Platform
 *   - Text Search  → https://maps.googleapis.com/maps/api/place/textsearch/json
 *   - Place Details → https://maps.googleapis.com/maps/api/place/details/json
 *   - Nearby Search → https://maps.googleapis.com/maps/api/place/nearbysearch/json
 *
 * Cost estimate: ~$32 per full run (1,000 places × $0.017 text search + $0.017 details)
 * Free tier covers $200/month → ~5,882 Text Search calls free per month
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── CONFIG ──────────────────────────────────────────────────────────────────

const API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const OUTPUT_FILE = path.join(__dirname, 'output', 'dealers_raw.json');
const ENRICHED_FILE = path.join(__dirname, 'output', 'dealers_enriched.json');
const SQL_FILE = path.join(__dirname, 'output', 'dealers_insert.sql');
const DELAY_MS = 200; // stay well under 50 QPS limit

// All free zones and automotive market areas to search
const SEARCH_QUERIES = [
  // DUCAMZ / Al Aweer (primary automotive free zone)
  'car dealer DUCAMZ Dubai',
  'car exporter DUCAMZ Ras Al Khor Dubai',
  'auto dealer Al Aweer free zone Dubai',
  'used car exporter Al Aweer Dubai',
  'vehicle exporter Dubai Automotive Zone',
  'new car dealer Dubai auto zone DUCAMZ',
  'car broker DUCAMZ Dubai',
  'FZCO car dealer Dubai Al Aweer',
  'automobile export company DUCAMZ Dubai',

  // JAFZA
  'car dealer JAFZA Jebel Ali Dubai',
  'vehicle importer exporter JAFZA Dubai',
  'automotive company Jebel Ali free zone Dubai',
  'car exporter Jebel Ali free zone FZCO',

  // DMCC
  'car trading company DMCC Dubai',
  'automotive dealer DMCC JLT Dubai',

  // IFZA / Dubai Silicon Oasis / DAFZA
  'car dealer IFZA Dubai free zone',
  'automobile broker DAFZA Dubai airport free zone',

  // Broader Arabic/multilingual searches
  'معارض سيارات دبي المنطقة الحرة',
  'تصدير سيارات دبي جافزا',
];

// GPS bounding boxes for each free zone (for Nearby Search fallback)
const FREE_ZONE_LOCATIONS = [
  {
    name: 'DUCAMZ / Al Aweer',
    lat: 25.1893,
    lng: 55.3732,
    radius: 2000,
    free_zone: 'DUCAMZ',
    keywords: ['car', 'auto', 'vehicle', 'motors', 'automobile'],
  },
  {
    name: 'JAFZA / Jebel Ali Port',
    lat: 24.9976,
    lng: 55.0615,
    radius: 3000,
    free_zone: 'JAFZA',
    keywords: ['car', 'auto', 'vehicle', 'motors'],
  },
  {
    name: 'DMCC / JLT',
    lat: 25.0752,
    lng: 55.1385,
    radius: 1500,
    free_zone: 'DMCC',
    keywords: ['car', 'auto', 'vehicle', 'motors'],
  },
];

// Place types to accept
const AUTOMOTIVE_TYPES = [
  'car_dealer',
  'car_rental',
  'car_repair',
  'car_wash',
  'establishment',
];

// Keywords that must appear in name or types to be included
const INCLUDE_KEYWORDS = [
  'motor', 'auto', 'car', 'vehicle', 'automobil', 'wheel', 'drive',
  'export', 'import', 'trade', 'dealer', 'garage', 'fleet', 'transport',
  'سيارة', 'سيارات', 'مركبة',
];

// Keywords that indicate non-automotive (exclude)
const EXCLUDE_KEYWORDS = [
  'restaurant', 'cafe', 'hotel', 'spa', 'salon', 'clinic', 'pharmacy',
  'school', 'bank', 'insurance', 'supermarket', 'grocery', 'laundry',
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json();
}

function isAutomotivePlace(place) {
  const name = (place.name || '').toLowerCase();
  const types = (place.types || []).join(' ').toLowerCase();
  const combined = `${name} ${types}`;

  const excluded = EXCLUDE_KEYWORDS.some((kw) => combined.includes(kw));
  if (excluded) return false;

  const hasAutoType = place.types?.some((t) => AUTOMOTIVE_TYPES.includes(t));
  const hasAutoKeyword = INCLUDE_KEYWORDS.some((kw) =>
    combined.includes(kw.toLowerCase())
  );

  return hasAutoType || hasAutoKeyword;
}

function inferFreeZone(place) {
  const addr = (place.formatted_address || place.vicinity || '').toLowerCase();
  const name = (place.name || '').toLowerCase();
  const combined = `${addr} ${name}`;

  if (combined.includes('ducamz') || combined.includes('al aweer') || combined.includes('ras al khor'))
    return 'DUCAMZ';
  if (combined.includes('jafza') || combined.includes('jebel ali'))
    return 'JAFZA';
  if (combined.includes('dmcc') || combined.includes('jlt') || combined.includes('jumeirah lake'))
    return 'DMCC';
  if (combined.includes('ifza') || combined.includes('silicon oasis') || combined.includes('dso'))
    return 'IFZA';
  if (combined.includes('dafza') || combined.includes('airport free zone'))
    return 'DAFZA';
  if (combined.includes('dubai south') || combined.includes('dwc'))
    return 'Dubai South';

  return 'Dubai Free Zone';
}

function inferDealerType(place) {
  const name = (place.name || '').toLowerCase();
  const types = (place.types || []).join(' ');

  if (name.includes('export') || name.includes('import')) return 'exporter';
  if (name.includes('broker') || name.includes('trading')) return 'broker';
  if (types.includes('car_dealer')) return 'dealer';
  if (name.includes('fleet')) return 'fleet';
  return 'dealer';
}

function inferSpecialties(place) {
  const name = (place.name || '').toLowerCase();
  const specs = [];

  if (name.includes('new') || name.includes('brand')) specs.push('new_cars');
  if (name.includes('used') || name.includes('second')) specs.push('used_cars');
  if (name.includes('export')) specs.push('export');
  if (name.includes('import')) specs.push('import');
  if (name.includes('luxury') || name.includes('premium')) specs.push('luxury');
  if (name.includes('commercial') || name.includes('truck')) specs.push('commercial');
  if (name.includes('electric') || name.includes('ev')) specs.push('electric');
  if (name.includes('fleet')) specs.push('fleet');
  if (name.includes('4x4') || name.includes('off road')) specs.push('offroad');
  if (name.includes('spare') || name.includes('parts')) specs.push('spare_parts');

  return specs.length > 0 ? specs : ['used_cars', 'export'];
}

// ─── API CALLS ───────────────────────────────────────────────────────────────

async function textSearch(query, pageToken = null) {
  const params = new URLSearchParams({
    query,
    region: 'ae',
    key: API_KEY,
  });
  if (pageToken) params.set('pagetoken', pageToken);

  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?${params}`;
  const data = await fetchJson(url);

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    console.error(`  Text search error: ${data.status} — ${data.error_message || ''}`);
  }

  return data;
}

async function nearbySearch(lat, lng, radius, keyword, pageToken = null) {
  const params = new URLSearchParams({
    location: `${lat},${lng}`,
    radius: String(radius),
    keyword,
    type: 'car_dealer',
    key: API_KEY,
  });
  if (pageToken) params.set('pagetoken', pageToken);

  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params}`;
  const data = await fetchJson(url);

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    console.error(`  Nearby search error: ${data.status} — ${data.error_message || ''}`);
  }

  return data;
}

async function getPlaceDetails(placeId) {
  const params = new URLSearchParams({
    place_id: placeId,
    fields: [
      'place_id',
      'name',
      'formatted_address',
      'formatted_phone_number',
      'international_phone_number',
      'website',
      'rating',
      'user_ratings_total',
      'business_status',
      'types',
      'opening_hours',
      'geometry',
      'address_components',
      'url',
    ].join(','),
    key: API_KEY,
  });

  const url = `https://maps.googleapis.com/maps/api/place/details/json?${params}`;
  const data = await fetchJson(url);

  if (data.status !== 'OK') {
    console.error(`  Details error for ${placeId}: ${data.status}`);
    return null;
  }

  return data.result;
}

// ─── COLLECTION ──────────────────────────────────────────────────────────────

async function collectAllPlaceIds() {
  const seen = new Set();
  const candidates = [];
  let totalFetched = 0;

  console.log('\n📡 Phase 1: Text Search across all queries\n');

  for (const query of SEARCH_QUERIES) {
    console.log(`  🔍 "${query}"`);
    let pageToken = null;
    let page = 0;

    do {
      if (pageToken) await sleep(2000); // Google requires 2s between page_token calls
      else await sleep(DELAY_MS);

      const data = await textSearch(query, pageToken);
      const results = data.results || [];
      totalFetched += results.length;

      for (const place of results) {
        if (!seen.has(place.place_id) && isAutomotivePlace(place)) {
          seen.add(place.place_id);
          candidates.push({
            place_id: place.place_id,
            name: place.name,
            address: place.formatted_address,
            rating: place.rating,
            user_ratings_total: place.user_ratings_total,
            types: place.types,
            source_query: query,
          });
        }
      }

      pageToken = data.next_page_token || null;
      page++;

      process.stdout.write(
        `    Page ${page}: ${results.length} results, ${candidates.length} unique automotive places found\r`
      );
    } while (pageToken && page < 3); // max 3 pages (60 results) per query

    console.log(`    Page ${page}: done — ${candidates.length} unique automotive so far    `);
  }

  console.log('\n\n📡 Phase 2: Nearby Search by GPS coordinates\n');

  for (const zone of FREE_ZONE_LOCATIONS) {
    console.log(`  📍 ${zone.name} (radius: ${zone.radius}m)`);

    for (const keyword of zone.keywords) {
      await sleep(DELAY_MS);
      let pageToken = null;
      let page = 0;

      do {
        if (pageToken) await sleep(2000);
        const data = await nearbySearch(zone.lat, zone.lng, zone.radius, keyword, pageToken);
        const results = data.results || [];

        for (const place of results) {
          if (!seen.has(place.place_id) && isAutomotivePlace(place)) {
            seen.add(place.place_id);
            candidates.push({
              place_id: place.place_id,
              name: place.name,
              address: place.vicinity,
              rating: place.rating,
              user_ratings_total: place.user_ratings_total,
              types: place.types,
              source_query: `nearby:${zone.name}:${keyword}`,
              inferred_free_zone: zone.free_zone,
            });
          }
        }

        pageToken = data.next_page_token || null;
        page++;
      } while (pageToken && page < 3);
    }

    console.log(`    Done — total unique: ${candidates.length}`);
  }

  console.log(`\n✅ Phase 1+2 complete: ${candidates.length} unique automotive places found\n`);
  return candidates;
}

async function enrichWithDetails(candidates) {
  console.log(`\n🔬 Phase 3: Fetching full details for ${candidates.length} places\n`);

  const enriched = [];
  let done = 0;
  let errors = 0;

  for (const candidate of candidates) {
    await sleep(DELAY_MS);
    done++;

    try {
      const details = await getPlaceDetails(candidate.place_id);
      if (!details) {
        errors++;
        continue;
      }

      const lat = details.geometry?.location?.lat;
      const lng = details.geometry?.location?.lng;
      const free_zone = candidate.inferred_free_zone || inferFreeZone(details);
      const dealer_type = inferDealerType(details);
      const specialties = inferSpecialties(details);

      // Extract WhatsApp from website or phone heuristic
      const phone = details.international_phone_number || details.formatted_phone_number || null;
      const whatsapp = phone ? phone.replace(/\s+/g, '').replace('+', '') : null;

      enriched.push({
        // IDs
        google_place_id: details.place_id,
        source_query: candidate.source_query,

        // Core fields
        company_name: details.name,
        free_zone,
        dealer_type,

        // Contact
        phone: details.international_phone_number || details.formatted_phone_number,
        whatsapp: whatsapp ? `https://wa.me/${whatsapp}` : null,
        website: details.website || null,
        email: null, // not available via Places API, needs enrichment
        google_maps_url: details.url,

        // Location
        address: details.formatted_address,
        lat,
        lng,

        // Quality signals
        rating: details.rating || null,
        review_count: details.user_ratings_total || 0,
        is_open: details.business_status === 'OPERATIONAL',
        types: details.types,

        // AutoTradeX fields (inferred)
        specialties,
        languages: ['en', 'ar'],
        export_destinations: free_zone === 'DUCAMZ'
          ? ['AF', 'PK', 'NG', 'KE', 'TZ', 'ZA', 'GH', 'MA', 'DZ', 'TN']
          : ['AE', 'SA', 'KW', 'QA', 'BH', 'OM'],
        subscription_tier: (details.rating >= 4.5 && details.user_ratings_total >= 50) ? 'pro' : 'basic',
        is_verified: false,
      });

      const bar = '█'.repeat(Math.floor((done / candidates.length) * 30)).padEnd(30, '░');
      process.stdout.write(`  [${bar}] ${done}/${candidates.length} (${errors} errors)\r`);
    } catch (err) {
      errors++;
      console.error(`\n  ⚠️  Error for ${candidate.name}: ${err.message}`);
    }
  }

  console.log(`\n\n✅ Details fetched: ${enriched.length} dealers enriched, ${errors} errors\n`);
  return enriched;
}

// ─── OUTPUT ──────────────────────────────────────────────────────────────────

function generateSQL(dealers) {
  const rows = dealers.map((d) => {
    const escape = (v) => (v ? `'${String(v).replace(/'/g, "''")}'` : 'NULL');
    const arr = (v) =>
      v && v.length > 0 ? `ARRAY[${v.map((x) => `'${x}'`).join(',')}]` : 'NULL';

    return `  (
    ${escape(d.company_name)},
    ${escape(d.free_zone)},
    ${escape(d.dealer_type)},
    ${escape(d.phone)},
    ${escape(d.whatsapp)},
    ${escape(d.email)},
    ${escape(d.website)},
    ${escape(d.address)},
    ${d.lat ?? 'NULL'},
    ${d.lng ?? 'NULL'},
    ${d.rating ?? 'NULL'},
    ${d.review_count ?? 0},
    ${arr(d.languages)},
    ${arr(d.specialties)},
    ${arr(d.export_destinations)},
    ${escape(d.subscription_tier)},
    ${d.is_verified ? 'true' : 'false'},
    ${escape(d.google_place_id)},
    ${escape(d.google_maps_url)},
    NOW(),
    NOW()
  )`;
  });

  return `-- AutoTradeX — Dubai Free Zone Dealers
-- Generated: ${new Date().toISOString()}
-- Total: ${dealers.length} dealers
-- Source: Google Maps Places API

BEGIN;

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
  google_place_id,
  google_maps_url,
  created_at,
  updated_at
)
VALUES
${rows.join(',\n')}
ON CONFLICT (google_place_id) DO UPDATE SET
  phone = EXCLUDED.phone,
  website = EXCLUDED.website,
  address = EXCLUDED.address,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  updated_at = NOW();

COMMIT;

-- Summary by free zone:
SELECT free_zone, COUNT(*) as dealers, ROUND(AVG(rating),2) as avg_rating
FROM dealers
WHERE google_place_id IS NOT NULL
GROUP BY free_zone
ORDER BY dealers DESC;
`;
}

function printSummary(dealers) {
  console.log('\n' + '═'.repeat(60));
  console.log('  SCRAPING SUMMARY');
  console.log('═'.repeat(60));

  const byZone = {};
  for (const d of dealers) {
    byZone[d.free_zone] = (byZone[d.free_zone] || 0) + 1;
  }

  for (const [zone, count] of Object.entries(byZone).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${zone.padEnd(20)} ${count} dealers`);
  }

  console.log('─'.repeat(60));
  console.log(`  TOTAL:               ${dealers.length} dealers`);

  const withPhone = dealers.filter((d) => d.phone).length;
  const withWebsite = dealers.filter((d) => d.website).length;
  const withRating = dealers.filter((d) => d.rating).length;
  const avgRating = dealers.filter((d) => d.rating).reduce((s, d) => s + d.rating, 0) / withRating;

  console.log(`  With phone:          ${withPhone} (${Math.round(withPhone/dealers.length*100)}%)`);
  console.log(`  With website:        ${withWebsite} (${Math.round(withWebsite/dealers.length*100)}%)`);
  console.log(`  With rating:         ${withRating}`);
  console.log(`  Avg rating:          ${avgRating.toFixed(2)} ⭐`);
  console.log('═'.repeat(60) + '\n');
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🚗 AutoTradeX — Dubai Free Zone Dealer Scraper');
  console.log('━'.repeat(60));
  console.log(`  API Key: ${API_KEY ? '✅ Set' : '❌ Missing — set GOOGLE_MAPS_API_KEY'}`);
  console.log(`  Output: ${path.dirname(OUTPUT_FILE)}`);
  console.log('━'.repeat(60));

  if (!API_KEY) {
    console.error('\n❌ GOOGLE_MAPS_API_KEY environment variable is required.\n');
    console.log('  Run: GOOGLE_MAPS_API_KEY=your_key node scraper.js\n');
    process.exit(1);
  }

  await fs.mkdir(path.join(__dirname, 'output'), { recursive: true });

  // Phase 1 & 2: Collect all place_ids
  const candidates = await collectAllPlaceIds();
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(candidates, null, 2));
  console.log(`💾 Raw data saved to ${OUTPUT_FILE}`);

  // Phase 3: Enrich with full details
  const enriched = await enrichWithDetails(candidates);
  await fs.writeFile(ENRICHED_FILE, JSON.stringify(enriched, null, 2));
  console.log(`💾 Enriched data saved to ${ENRICHED_FILE}`);

  // Phase 4: Generate SQL
  const sql = generateSQL(enriched);
  await fs.writeFile(SQL_FILE, sql);
  console.log(`💾 SQL insert file saved to ${SQL_FILE}`);

  // Print summary
  printSummary(enriched);

  console.log('✅ Done! Next step: node db-import.js\n');
}

main().catch((err) => {
  console.error('\n💥 Fatal error:', err.message);
  process.exit(1);
});
