# AutoTradeX — Dubai Free Zone Dealer Scraper

Collecte automatique des dealers automobiles des free zones de Dubaï
(DUCAMZ, JAFZA, DMCC, IFZA, DAFZA) via Google Maps Places API,
et import direct dans la base de données PostgreSQL AutoTradeX.

## Architecture

```
scraper.js  →  output/dealers_raw.json
               output/dealers_enriched.json
               output/dealers_insert.sql
    ↓
enrich.js   →  output/dealers_final.json
    ↓
db-import.js → PostgreSQL (table: dealers)
```

## Installation rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec votre clé Google Maps et DATABASE_URL

# 3. Lancer le scraping complet
GOOGLE_MAPS_API_KEY=AIza... DATABASE_URL=postgresql://... npm run scrape

# 4. Enrichir avec emails/WhatsApp (depuis les sites web)
node enrich.js

# 5. Importer en base
DATABASE_URL=postgresql://... npm run import
```

## Commandes disponibles

| Commande | Description |
|----------|-------------|
| `npm run scrape` | Scraping Google Maps → JSON |
| `node enrich.js` | Enrichissement email/WhatsApp/social |
| `npm run import` | Import JSON → PostgreSQL |
| `npm run full` | Scraping + Import en une commande |

## Obtenir une clé Google Maps API

1. Aller sur https://console.cloud.google.com
2. Créer un projet → "APIs & Services" → "Enable APIs"
3. Activer **Places API** (Legacy) ou **Places API (New)**
4. Créer une clé API → "Credentials" → "+ Create Credentials"
5. Restreindre la clé à "Places API" pour la sécurité

**Coût estimé par run complet :**
- Text Search: 20 requêtes × 3 pages × $0.032 = ~$1.92
- Nearby Search: 15 requêtes × 3 pages × $0.032 = ~$1.44
- Place Details: ~500 places × $0.017 = ~$8.50
- **Total: ~$12–15 par run** (couvert par le crédit gratuit $200/mois)

## Zones ciblées

| Free Zone | Localisation | Focus |
|-----------|-------------|-------|
| **DUCAMZ** | Ras Al Khor, Al Aweer | Used cars, ré-export, brokers |
| **JAFZA** | Jebel Ali Port | Distributeurs officiels, import/export |
| **DMCC** | Jumeirah Lake Towers | Trading, commodités auto |
| **IFZA** | Dubai Silicon Oasis | PME, brokers internationaux |
| **DAFZA** | Dubai Airport | Import/export cargo aérien |

## Données collectées par dealer

```json
{
  "company_name": "Mursalin Motors FZCO",
  "free_zone": "DUCAMZ",
  "dealer_type": "exporter",
  "phone": "+971 4 285 XXXX",
  "whatsapp": "https://wa.me/971XXXXXXXXX",
  "email": "info@mursalinmotors.com",
  "website": "https://mursalinmotors.com",
  "address": "Room 173-193, DUCAMZ, Ras Al Khor, Dubai",
  "lat": 25.1893,
  "lng": 55.3732,
  "rating": 4.3,
  "review_count": 47,
  "specialties": ["used_cars", "export", "import"],
  "export_destinations": ["AF", "PK", "NG", "KE", "TZ"],
  "languages": ["en", "ar", "ur"],
  "google_place_id": "ChIJ...",
  "google_maps_url": "https://maps.google.com/?cid=..."
}
```

## Résultats attendus

- **DUCAMZ** : 200–400 dealers/exporters
- **JAFZA** : 150–300 entreprises auto
- **DMCC/IFZA/DAFZA** : 50–100 chacune
- **Total estimé** : 500–900 entreprises uniques

## Stratégie d'enrichissement email

Le script `enrich.js` visite les sites web des dealers et extrait :
- Emails depuis les pages `/contact` et `/about`
- Numéros WhatsApp depuis les liens `wa.me/`
- Instagram depuis les liens `instagram.com/`
- Destinations d'export depuis le contenu textuel
- Langues parlées depuis les mentions textuelles

Taux de succès attendu :
- Email : ~40–60% des dealers avec site web
- WhatsApp : ~50–70% (très utilisé dans le secteur)

## Mise à jour périodique

```bash
# Cron job recommandé : toutes les 2 semaines
# Ajouter dans crontab -e :
0 3 1,15 * * cd /path/to/scraper && npm run full >> logs/scraper.log 2>&1
```

## Dépannage

**"REQUEST_DENIED" de l'API Google**
→ Vérifier que Places API est bien activée dans Google Cloud Console
→ Vérifier que la clé API n'a pas de restriction d'IP

**"OVER_QUERY_LIMIT"**
→ Augmenter DELAY_MS à 500ms
→ Vérifier le quota dans Google Cloud Console

**Connexion PostgreSQL échouée**
→ Vérifier DATABASE_URL
→ Tester : `psql $DATABASE_URL -c "SELECT 1"`

**Peu de résultats**
→ Essayer le script avec `--test` flag pour 5 requêtes seulement
→ Vérifier que la zone géographique est correcte (lat/lng DUCAMZ)
