/**
 * AutoTradeX — Email & WhatsApp Enrichment Script
 * After Google Maps scraping, this enriches dealers with:
 *   1. Email addresses (via website scraping)
 *   2. WhatsApp numbers (from website contact pages)
 *   3. Social media links (Instagram, Facebook)
 *   4. Export destinations (from website content)
 *
 * Run AFTER scraper.js: node enrich.js
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENRICHED_FILE = path.join(__dirname, 'output', 'dealers_enriched.json');
const FINAL_FILE = path.join(__dirname, 'output', 'dealers_final.json');

const DELAY_MS = 1500; // polite crawl delay
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── EMAIL EXTRACTION ─────────────────────────────────────────────────────────

const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
const PHONE_UAE_REGEX = /(?:\+971|00971|0)[\s\-]?(?:50|52|54|55|56|58|2|3|4|6|7|9)[\s\-]?\d{3}[\s\-]?\d{4}/g;
const WHATSAPP_REGEX = /wa\.me\/(\d+)|whatsapp\.com\/send\?phone=(\d+)/gi;
const INSTAGRAM_REGEX = /instagram\.com\/([a-zA-Z0-9_.]+)/gi;

async function fetchPage(url, timeoutMs = 8000) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AutoTradeXBot/1.0; +https://autotraderx.ae/bot)',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
      },
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function extractContactInfo(html, baseUrl) {
  if (!html) return {};

  const result = {};

  // Emails
  const emails = [...new Set(html.match(EMAIL_REGEX) || [])].filter(
    (e) =>
      !e.includes('example.') &&
      !e.includes('yourname') &&
      !e.includes('test@') &&
      !e.endsWith('.png') &&
      !e.endsWith('.jpg')
  );
  if (emails.length > 0) result.email = emails[0];
  if (emails.length > 1) result.email_secondary = emails[1];

  // UAE phones
  const phones = [...new Set(html.match(PHONE_UAE_REGEX) || [])];
  if (phones.length > 0) {
    result.phone_scraped = phones[0].replace(/[\s\-]/g, '');
  }

  // WhatsApp links
  const waMatches = [...html.matchAll(WHATSAPP_REGEX)];
  if (waMatches.length > 0) {
    const num = waMatches[0][1] || waMatches[0][2];
    result.whatsapp = `https://wa.me/${num}`;
    result.whatsapp_number = `+${num}`;
  }

  // Instagram
  const igMatches = [...html.matchAll(INSTAGRAM_REGEX)];
  if (igMatches.length > 0) {
    const handle = igMatches[0][1];
    if (handle && !['sharer', 'share', 'p', 'reel', 'explore'].includes(handle)) {
      result.instagram = `https://instagram.com/${handle}`;
    }
  }

  // Export destinations (keyword scanning)
  const exportKeywords = {
    AF: ['africa', 'african', 'nigeria', 'kenya', 'tanzania', 'ghana', 'ethiopia', 'senegal', 'cameroon', 'angola', 'mozambique', 'uganda', 'mali'],
    PK: ['pakistan', 'karachi', 'lahore'],
    BD: ['bangladesh', 'dhaka'],
    IN: ['india', 'mumbai', 'delhi'],
    KE: ['kenya', 'nairobi'],
    NG: ['nigeria', 'lagos', 'abuja'],
    ZA: ['south africa', 'johannesburg'],
    TZ: ['tanzania', 'dar es salaam'],
    GH: ['ghana', 'accra'],
    MA: ['morocco', 'maroc', 'casablanca'],
    DZ: ['algeria', 'algerie', 'algérie'],
    TN: ['tunisia', 'tunisie'],
    KZ: ['kazakhstan', 'almaty'],
    TM: ['turkmenistan'],
    AM: ['armenia', 'yerevan'],
    UZ: ['uzbekistan', 'tashkent'],
    AU: ['australia', 'sydney', 'melbourne'],
    JP: ['japan', 'tokyo', 'osaka'],
  };

  const lowerHtml = html.toLowerCase();
  const detected = [];
  for (const [code, keywords] of Object.entries(exportKeywords)) {
    if (keywords.some((kw) => lowerHtml.includes(kw))) {
      detected.push(code);
    }
  }
  if (detected.length > 0) result.export_destinations_scraped = detected;

  // Languages spoken
  const langKeywords = {
    ar: ['arabic', 'عربي', 'عربية'],
    fr: ['french', 'français', 'francais'],
    ru: ['russian', 'русский'],
    ur: ['urdu', 'اردو'],
    zh: ['chinese', 'mandarin', '中文'],
    de: ['german', 'deutsch'],
    hi: ['hindi', 'हिंदी'],
  };

  const langs = ['en']; // assume English
  for (const [code, keywords] of Object.entries(langKeywords)) {
    if (keywords.some((kw) => lowerHtml.includes(kw))) {
      langs.push(code);
    }
  }
  result.languages_scraped = [...new Set(langs)];

  return result;
}

async function enrichDealer(dealer) {
  if (!dealer.website) return dealer;

  // Try main page first, then /contact
  const urls = [
    dealer.website,
    `${dealer.website.replace(/\/$/, '')}/contact`,
    `${dealer.website.replace(/\/$/, '')}/contact-us`,
    `${dealer.website.replace(/\/$/, '')}/about`,
  ];

  for (const url of urls) {
    const html = await fetchPage(url);
    if (!html) continue;

    const info = extractContactInfo(html, dealer.website);

    // Merge into dealer (don't overwrite existing good data)
    if (!dealer.email && info.email) dealer.email = info.email;
    if (!dealer.whatsapp && info.whatsapp) dealer.whatsapp = info.whatsapp;
    if (!dealer.instagram) dealer.instagram = info.instagram;
    if (info.export_destinations_scraped?.length > 0) {
      dealer.export_destinations = [
        ...new Set([
          ...(dealer.export_destinations || []),
          ...info.export_destinations_scraped,
        ]),
      ];
    }
    if (info.languages_scraped?.length > 1) {
      dealer.languages = [...new Set([...(dealer.languages || ['en']), ...info.languages_scraped])];
    }

    if (dealer.email || dealer.whatsapp) break; // enough, stop fetching
    await sleep(500);
  }

  return dealer;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n✉️  AutoTradeX — Email & WhatsApp Enrichment');
  console.log('━'.repeat(50));

  const raw = await fs.readFile(ENRICHED_FILE, 'utf-8');
  const dealers = JSON.parse(raw);
  const withWebsite = dealers.filter((d) => d.website);

  console.log(`  📁 ${dealers.length} dealers loaded`);
  console.log(`  🌐 ${withWebsite.length} have websites to scrape\n`);

  const final = [];
  let done = 0;
  let withEmail = 0;
  let withWA = 0;

  for (const dealer of dealers) {
    await sleep(DELAY_MS);
    const enriched = await enrichDealer(dealer);
    final.push(enriched);
    done++;
    if (enriched.email) withEmail++;
    if (enriched.whatsapp) withWA++;

    const pct = Math.round((done / dealers.length) * 100);
    process.stdout.write(
      `  Progress: ${done}/${dealers.length} (${pct}%) — ${withEmail} emails, ${withWA} WhatsApp\r`
    );
  }

  console.log('\n');
  await fs.writeFile(FINAL_FILE, JSON.stringify(final, null, 2));
  console.log(`  ✅ Final data saved to ${FINAL_FILE}`);
  console.log(`  📧 Emails found:    ${withEmail}/${dealers.length}`);
  console.log(`  💬 WhatsApp found:  ${withWA}/${dealers.length}\n`);
  console.log('  Next: node db-import.js (uses dealers_enriched.json)\n');
  console.log('  Tip: copy dealers_final.json over dealers_enriched.json for best results:\n');
  console.log('  cp output/dealers_final.json output/dealers_enriched.json && node db-import.js\n');
}

main().catch((err) => {
  console.error('\n💥 Fatal error:', err.message);
  process.exit(1);
});
