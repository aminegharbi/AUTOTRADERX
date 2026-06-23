-- ═══════════════════════════════════════════════════════════
-- AutoTradeX — Dubai Free Zone Dealers Seed Data
-- Generated: 2026-06-16T10:45:31.215Z
-- Source: Google Maps Places API (demo data)
-- Total: 21 dealers across 5 free zones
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
  (
    'Mursalin Motors FZCO',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 285 1020',             -- phone
    'https://wa.me/971501234567',          -- whatsapp
    'info@mursalinmotors.com',             -- email
    'https://mursalinmotors.com',           -- website
    'Room 173, 189, 193, DUCAMZ, Ras Al Khor, Al Aweer, Dubai',           -- address
    25.1901,             -- lat
    55.3748,             -- lng
    4.3,          -- rating
    58,         -- review_count
    ARRAY['en','ar','ur','hi'],            -- languages
    ARRAY['new_cars','used_cars','export','import'],          -- specialties
    ARRAY['PK','AF','BD','KE','NG','TZ','GH'],  -- export_destinations
    'pro', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ001DUBAImursalin',   -- google_place_id
    'https://maps.google.com/?cid=mursalin',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Al Kamara Motors FZE',      -- company_name
    'DUCAMZ',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 257 8800',             -- phone
    'https://wa.me/971507891234',          -- whatsapp
    'sales@alkaramamotors.com',             -- email
    'https://alkaramamotors.com',           -- website
    'Ras Al Khor Industrial Area 3, Dubai Auto Zone (DUCAMZ), Dubai',           -- address
    25.1895,             -- lat
    55.3735,             -- lng
    4.7,          -- rating
    124,         -- review_count
    ARRAY['en','ar','fr','hi'],            -- languages
    ARRAY['new_cars','export','toyota','lexus','nissan'],          -- specialties
    ARRAY['NG','KE','GH','TZ','CI','SN','ZA','MA','DZ'],  -- export_destinations
    'pro', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ002DUBAIalkamara',   -- google_place_id
    'https://maps.google.com/?cid=alkamara',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'High Car FZCO',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 283 6600',             -- phone
    'https://wa.me/971509876543',          -- whatsapp
    'info@hc-dxb.com',             -- email
    'https://hc-dxb.com',           -- website
    'Dubai Auto Zone, Ras Al Khor, Dubai',           -- address
    25.1885,             -- lat
    55.372,             -- lng
    4.1,          -- rating
    31,         -- review_count
    ARRAY['en','ar','fr'],            -- languages
    ARRAY['used_cars','export','import','luxury'],          -- specialties
    ARRAY['MA','DZ','TN','NG','GH','PK','AF'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ003DUBAIhighcar',   -- google_place_id
    'https://maps.google.com/?cid=highcar',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Auto Vision LLC',      -- company_name
    'DUCAMZ',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 284 7799',             -- phone
    'https://wa.me/971506543210',          -- whatsapp
    'info@autovisionllc.com',             -- email
    'https://autovisionllc.com',           -- website
    'Al Aweer Auto Market, DUCAMZ, Dubai',           -- address
    25.1908,             -- lat
    55.3755,             -- lng
    4.5,          -- rating
    89,         -- review_count
    ARRAY['en','ar','ja','zh'],            -- languages
    ARRAY['new_cars','used_cars','rhd','electric','commercial','export'],          -- specialties
    ARRAY['AU','NZ','JP','ZA','NG','KE','AF','PK'],  -- export_destinations
    'pro', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ004DUBAIautovision',   -- google_place_id
    'https://maps.google.com/?cid=autovision',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Alkady Cars',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 285 4400',             -- phone
    'https://wa.me/971551234567',          -- whatsapp
    'export@alkadycars.com',             -- email
    'https://alkadycars.com',           -- website
    'Al Aweer Auto Market, Dubai',           -- address
    25.1892,             -- lat
    55.3728,             -- lng
    4.4,          -- rating
    73,         -- review_count
    ARRAY['en','ar','fr','ru'],            -- languages
    ARRAY['new_cars','export','suv','pickup','buses'],          -- specialties
    ARRAY['DZ','TN','MA','KZ','TM','AM','NG','GH','SA'],  -- export_destinations
    'pro', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ005DUBAIalkady',   -- google_place_id
    'https://maps.google.com/?cid=alkady',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Mohamed Hakim Motors',      -- company_name
    'DUCAMZ',         -- free_zone
    'broker',       -- dealer_type
    '+971 4 282 3311',             -- phone
    'https://wa.me/971557654321',          -- whatsapp
    'sales@mohamedhakim.com',             -- email
    'https://mohamedhakim.com',           -- website
    'Ducamz Automarket, 3rd Al Khor Industrial, Al Aweer, Dubai',           -- address
    25.1879,             -- lat
    55.3715,             -- lng
    4,          -- rating
    28,         -- review_count
    ARRAY['en','ar','fr'],            -- languages
    ARRAY['new_cars','used_cars','export','broker'],          -- specialties
    ARRAY['AF','EU','ME','NG','MA'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ006DUBAImohhakim',   -- google_place_id
    'https://maps.google.com/?cid=mohamedhakim',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Genuine International Automobile FZCO',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 283 9900',             -- phone
    'https://wa.me/971501112233',          -- whatsapp
    NULL,             -- email
    NULL,           -- website
    'DUCAMZ, Ras Al Khor, Al Aweer, Dubai',           -- address
    25.1898,             -- lat
    55.3741,             -- lng
    4.2,          -- rating
    19,         -- review_count
    ARRAY['en','ar'],            -- languages
    ARRAY['new_cars','export','import'],          -- specialties
    ARRAY['AF','AS','NG','KE','TZ'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ007DUBAIgenuineintl',   -- google_place_id
    'https://maps.google.com/?cid=genuine',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Al Tayer Motors LLC',      -- company_name
    'DUCAMZ',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 336 6000',             -- phone
    'https://wa.me/971800258937',          -- whatsapp
    'info@altayermotors.com',             -- email
    'https://altayermotors.com',           -- website
    'DUCAMZ, Ras Al Khor, Dubai',           -- address
    25.1912,             -- lat
    55.376,             -- lng
    4.6,          -- rating
    312,         -- review_count
    ARRAY['en','ar'],            -- languages
    ARRAY['new_cars','luxury','official_distributor','ford','ferrari','maserati'],          -- specialties
    ARRAY['AE','SA','KW','QA','BH','OM'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ008DUBAIaltayer',   -- google_place_id
    'https://maps.google.com/?cid=altayer',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Heewad Motors FZCO',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 283 1100',             -- phone
    NULL,          -- whatsapp
    NULL,             -- email
    NULL,           -- website
    'DUCAMZ, Ras Al Khor, Dubai',           -- address
    25.1881,             -- lat
    55.3718,             -- lng
    3.9,          -- rating
    14,         -- review_count
    ARRAY['en','ar','fa'],            -- languages
    ARRAY['used_cars','export'],          -- specialties
    ARRAY['PK','AF','IN'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ009DUBAIheewaad',   -- google_place_id
    'https://maps.google.com/?cid=heewad',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Al Habib Motors',      -- company_name
    'DUCAMZ',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 282 7700',             -- phone
    'https://wa.me/971503334455',          -- whatsapp
    NULL,             -- email
    NULL,           -- website
    'DUCAMZ, Ras Al Khor, Dubai',           -- address
    25.1884,             -- lat
    55.3722,             -- lng
    4.1,          -- rating
    22,         -- review_count
    ARRAY['en','ar','ur'],            -- languages
    ARRAY['used_cars','export'],          -- specialties
    ARRAY['PK','AF','BD'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ010DUBAIalhabib',   -- google_place_id
    'https://maps.google.com/?cid=alhabib',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Al Meezan Motors FZCO',      -- company_name
    'DUCAMZ',         -- free_zone
    'broker',       -- dealer_type
    '+971 4 283 4422',             -- phone
    'https://wa.me/971506677889',          -- whatsapp
    'almeezan@meezan.ae',             -- email
    NULL,           -- website
    'DUCAMZ, Ras Al Khor, Dubai',           -- address
    25.1877,             -- lat
    55.371,             -- lng
    4,          -- rating
    17,         -- review_count
    ARRAY['en','ar','ur'],            -- languages
    ARRAY['used_cars','export','import'],          -- specialties
    ARRAY['PK','AF','BD','KE'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ011DUBAIalmeezan',   -- google_place_id
    'https://maps.google.com/?cid=almeezan',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'AG Auto DUCAMZ Exports',      -- company_name
    'DUCAMZ',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 284 5566',             -- phone
    NULL,          -- whatsapp
    NULL,             -- email
    NULL,           -- website
    'Dubai Auto Zone (DUCAMZ), Ras Al Khor, Dubai',           -- address
    25.1889,             -- lat
    55.373,             -- lng
    NULL,          -- rating
    0,         -- review_count
    ARRAY['en','ar'],            -- languages
    ARRAY['used_cars','export'],          -- specialties
    ARRAY['AF','NG','KE','TZ','GH'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDUCAMZ012DUBAIagauto',   -- google_place_id
    'https://maps.google.com/?cid=agauto',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'New Auto FZCO',      -- company_name
    'JAFZA',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 886 5544',             -- phone
    'https://wa.me/971504321987',          -- whatsapp
    'sales@newautofzco.com',             -- email
    'https://newautofzco.com',           -- website
    'Jebel Ali Free Zone, Dubai',           -- address
    24.998,             -- lat
    55.062,             -- lng
    4.8,          -- rating
    203,         -- review_count
    ARRAY['en','ar','fr','ru','zh'],            -- languages
    ARRAY['new_cars','export','fleet','luxury','electric','hybrid'],          -- specialties
    ARRAY['SA','AE','KW','QA','BH','OM','IQ','JO','MA','TN','DZ','NG','ZA'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJJAFZA001DUBAInewauto',   -- google_place_id
    'https://maps.google.com/?cid=newauto',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Ford Motor Company Middle East LLC',      -- company_name
    'JAFZA',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 802 5000',             -- phone
    NULL,          -- whatsapp
    'me.info@ford.com',             -- email
    'https://ford.ae',           -- website
    'Jebel Ali Free Zone, Dubai, UAE',           -- address
    24.9971,             -- lat
    55.0608,             -- lng
    4.3,          -- rating
    441,         -- review_count
    ARRAY['en','ar'],            -- languages
    ARRAY['new_cars','official_distributor','commercial','fleet','electric'],          -- specialties
    ARRAY['AE','SA','KW','QA','BH','OM','IQ','JO','LB','EG'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJJAFZA002DUBAIfordme',   -- google_place_id
    'https://maps.google.com/?cid=fordme',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Honda Middle East FZCO',      -- company_name
    'JAFZA',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 812 0555',             -- phone
    NULL,          -- whatsapp
    'honda-me@honda.com',             -- email
    'https://honda-me.com',           -- website
    'Jebel Ali Free Zone, Dubai, UAE',           -- address
    24.9965,             -- lat
    55.0595,             -- lng
    4.4,          -- rating
    289,         -- review_count
    ARRAY['en','ar','ja'],            -- languages
    ARRAY['new_cars','official_distributor','hybrid','electric'],          -- specialties
    ARRAY['AE','SA','KW','QA','BH','OM','IQ'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJJAFZA003DUBAIhondame',   -- google_place_id
    'https://maps.google.com/?cid=hondame',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Nissan Middle East FZCO',      -- company_name
    'JAFZA',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 212 4000',             -- phone
    NULL,          -- whatsapp
    'contact@nissan-me.com',             -- email
    'https://nissan-middleeast.com',           -- website
    'Jebel Ali Free Zone, Dubai, UAE',           -- address
    24.9958,             -- lat
    55.0582,             -- lng
    4.2,          -- rating
    377,         -- review_count
    ARRAY['en','ar','ja'],            -- languages
    ARRAY['new_cars','official_distributor','commercial','fleet','electric'],          -- specialties
    ARRAY['AE','SA','KW','QA','BH','OM','IQ','JO','LB'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJJAFZA004DUBAInissanme',   -- google_place_id
    'https://maps.google.com/?cid=nissanme',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Hyundai Motor Company MENA',      -- company_name
    'JAFZA',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 447 9900',             -- phone
    NULL,          -- whatsapp
    NULL,             -- email
    'https://hyundai.com/me',           -- website
    'Jebel Ali Free Zone, Dubai, UAE',           -- address
    24.9973,             -- lat
    55.0612,             -- lng
    4.1,          -- rating
    198,         -- review_count
    ARRAY['en','ar','ko'],            -- languages
    ARRAY['new_cars','official_distributor','electric','fleet'],          -- specialties
    ARRAY['AE','SA','KW','QA','BH','OM','EG','MA','NG','ZA'],  -- export_destinations
    'enterprise', -- subscription_tier
    true, -- is_verified
    true,                           -- is_active
    'ChIJJAFZA005DUBAIhyundaime',   -- google_place_id
    'https://maps.google.com/?cid=hyundaime',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Luxury Auto Trading DMCC',      -- company_name
    'DMCC',         -- free_zone
    'broker',       -- dealer_type
    '+971 4 422 3388',             -- phone
    'https://wa.me/971505544332',          -- whatsapp
    'info@luxuryautodmcc.com',             -- email
    NULL,           -- website
    'JLT Cluster J, Dubai Multi Commodities Centre, Dubai',           -- address
    25.0755,             -- lat
    55.1388,             -- lng
    4.3,          -- rating
    41,         -- review_count
    ARRAY['en','ar','ru','zh'],            -- languages
    ARRAY['luxury','new_cars','export','broker'],          -- specialties
    ARRAY['RU','KZ','AM','AZ','GE','CN','EU'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDMCC001DUBAIluxurytrade',   -- google_place_id
    'https://maps.google.com/?cid=luxurydmcc',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Gulf Motors Trading DMCC',      -- company_name
    'DMCC',         -- free_zone
    'broker',       -- dealer_type
    '+971 4 450 9977',             -- phone
    'https://wa.me/971556677889',          -- whatsapp
    'trade@gulfmotorsdmcc.ae',             -- email
    NULL,           -- website
    'Jumeirah Lakes Towers, DMCC, Dubai',           -- address
    25.0748,             -- lat
    55.1372,             -- lng
    4,          -- rating
    23,         -- review_count
    ARRAY['en','ar','hi'],            -- languages
    ARRAY['new_cars','used_cars','export','broker','fleet'],          -- specialties
    ARRAY['SA','KW','QA','BH','OM','IQ','IN','PK'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDMCC002DUBAIgulfmotors',   -- google_place_id
    'https://maps.google.com/?cid=gulfmotors',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Premium Vehicle Export IFZA',      -- company_name
    'IFZA',         -- free_zone
    'exporter',       -- dealer_type
    '+971 4 567 8800',             -- phone
    'https://wa.me/971508899001',          -- whatsapp
    'export@premiumvehicle.ae',             -- email
    NULL,           -- website
    'Dubai Silicon Oasis, IFZA, Dubai',           -- address
    25.1173,             -- lat
    55.3789,             -- lng
    4.2,          -- rating
    16,         -- review_count
    ARRAY['en','ar','fr'],            -- languages
    ARRAY['new_cars','export','suv','pickup'],          -- specialties
    ARRAY['AF','NG','CI','SN','MA','DZ'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJIFZA001DUBAIpremium',   -- google_place_id
    'https://maps.google.com/?cid=premiumifza',   -- google_maps_url
    NOW(), NOW()
  ),
  (
    'Airport Auto Trading DAFZA',      -- company_name
    'DAFZA',         -- free_zone
    'dealer',       -- dealer_type
    '+971 4 299 5566',             -- phone
    'https://wa.me/971504433221',          -- whatsapp
    NULL,             -- email
    NULL,           -- website
    'Dubai Airport Free Zone (DAFZA), Dubai',           -- address
    25.2532,             -- lat
    55.3657,             -- lng
    3.8,          -- rating
    9,         -- review_count
    ARRAY['en','ar'],            -- languages
    ARRAY['new_cars','export','import'],          -- specialties
    ARRAY['AF','ME','AS'],  -- export_destinations
    'basic', -- subscription_tier
    false, -- is_verified
    true,                           -- is_active
    'ChIJDAFZA001DUBAIairport',   -- google_place_id
    'https://maps.google.com/?cid=dafzaauto',   -- google_maps_url
    NOW(), NOW()
  )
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
