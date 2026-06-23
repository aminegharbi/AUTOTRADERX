# 🚗 AutoTradeX Dubai — Setup Guide

> AI-Powered Automotive Trading Platform for Dubai Free Zone  
> NestJS · Next.js · PostgreSQL · Elasticsearch · Redis · Docker

---

## ⚡ Démarrage rapide (5 minutes)

### Prérequis
- Docker Desktop ≥ 4.x (Mac/Windows) ou Docker Engine ≥ 24 (Linux)
- Git
- **IntelliJ IDEA** avec plugin Docker (pre-installé dans Ultimate Edition)
- 8 GB RAM minimum disponible pour Docker

### 1. Cloner et configurer

```bash
git clone https://github.com/ton-org/autotraderx.git
cd autotraderx

# Créer le fichier .env depuis le template
cp .env.example .env
```

Éditer `.env` avec tes vraies valeurs (OpenAI key, Stripe, etc.)

### 2. Démarrer

```bash
# Option A — Commande make (recommandée)
make up

# Option B — Docker Compose directement
docker compose up -d

# Option C — Via IntelliJ (voir section IntelliJ ci-dessous)
```

### 3. Vérifier

| Service | URL | Credentials |
|---|---|---|
| **Frontend** | http://localhost:3000 | — |
| **API** | http://localhost:4000 | — |
| **Swagger docs** | http://localhost:4000/api/docs | — |
| **PostgreSQL** | localhost:5432 | atx / (voir .env) |
| **Redis** | localhost:6379 | (voir .env) |
| **Elasticsearch** | http://localhost:9200 | — |
| **Admin** | http://localhost:3000/admin | admin@autotraderx.ae / Admin@2024 |

---

## 🧰 Commandes principales

```bash
make up          # Démarrer tous les services
make down        # Arrêter tous les services
make logs        # Voir les logs en temps réel
make logs-api    # Logs NestJS uniquement
make ps          # Status de tous les conteneurs
make status      # Health check complet
make fresh       # Reset complet (⚠️  efface les données)

# Base de données
make migrate     # Appliquer les migrations
make seed        # Injecter les données de test
make db-backup   # Backup PostgreSQL → ./backups/
make shell-db    # Ouvrir psql dans le conteneur

# Shells
make shell-api   # bash dans le conteneur API
make shell-web   # bash dans le conteneur Web

# Tests
make test        # Lancer tous les tests
make lint        # Linter le code
```

---

## 🧠 IntelliJ IDEA — Configuration complète

### Import du projet

1. **File → Open** → sélectionner le dossier `autotraderx/`
2. IntelliJ détecte automatiquement :
   - Les projets Node.js (`apps/api`, `apps/web`)
   - Le fichier `docker-compose.yml`
   - Les configurations dans `.idea/runConfigurations/`

### Configurations Run/Debug (auto-importées)

Les fichiers `.idea/runConfigurations/*.xml` sont importés automatiquement :

| Configuration | Description |
|---|---|
| `🐳 AutoTradeX: Start All` | Lance docker compose up |
| `🛑 AutoTradeX: Stop All` | Lance docker compose down |
| `🔴 Debug: Attach to API` | Attache le debugger Node.js |

### Debug pas à pas du code NestJS

```
1. make up          → démarre les conteneurs (port 9229 ouvert)
2. Ouvrir IntelliJ
3. Run → "🔴 Debug: Attach to API (Node.js)"
4. Poser un breakpoint dans apps/api/src/...
5. Faire un appel API → le breakpoint se déclenche
```

Le volume mount `./apps/api/src:/app/src` garantit que **toute modification**
de fichier `.ts` redémarre automatiquement le serveur (hot reload via `ts-node`).

### Database dans IntelliJ

Le fichier `.idea/dataSources.xml` configure automatiquement la connexion :

1. Ouvrir le panneau **Database** (View → Tool Windows → Database)
2. La source `AutoTradeX PostgreSQL (Docker)` apparaît
3. Entrer le mot de passe depuis ton `.env`
4. Clic droit sur la DB → **Jump to Query Console**

### Plugin Docker requis

- **IntelliJ Ultimate** : plugin Docker pré-installé
- **IntelliJ Community** : installer le plugin "Docker" depuis Settings → Plugins

---

## 🐳 Architecture Docker

```
┌─────────────────────────────────────────────────────┐
│                  autotraderx_net                    │
│                                                     │
│  atx_web (3000)  ←→  atx_api (4000)                │
│       ↕                   ↕                         │
│  atx_nginx (80/443)  atx_postgres (5432)            │
│                      atx_redis (6379)               │
│                      atx_elasticsearch (9200)       │
└─────────────────────────────────────────────────────┘
```

### Volumes persistants

| Volume | Contenu |
|---|---|
| `pgdata` | Données PostgreSQL |
| `redisdata` | Données Redis (AOF) |
| `esdata` | Index Elasticsearch |
| `node_modules_api` | Dépendances Node API |
| `node_modules_web` | Dépendances Node Web |
| `next_cache` | Cache de build Next.js |

### Profiles Docker (optionnels)

```bash
# Outils dev (Kibana, Mailhog, Redis Commander, LocalStack)
docker compose --profile tools up -d

# Tout (avec Nginx reverse proxy)
docker compose --profile tools --profile proxy up -d
```

| Service | Profil | URL |
|---|---|---|
| Kibana | tools | http://localhost:5601 |
| Mailhog (emails) | tools | http://localhost:8025 |
| Redis Commander | tools | http://localhost:8081 |
| LocalStack (S3) | tools | http://localhost:4566 |

---

## 🚀 Déploiement sur serveur

### Prérequis serveur

```bash
# Ubuntu 22.04 LTS recommandé
# Minimum: 4 CPU, 8 GB RAM, 100 GB SSD

# Installer Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Cloner le projet
mkdir -p /opt/autotraderx
git clone https://github.com/ton-org/autotraderx.git /opt/autotraderx
cd /opt/autotraderx
```

### Configuration production

```bash
# Créer l'env de prod
cp .env.example .env
nano .env  # Remplir TOUTES les valeurs

# Générer des secrets forts
openssl rand -hex 32  # Pour JWT_ACCESS_SECRET
openssl rand -hex 32  # Pour JWT_REFRESH_SECRET
openssl rand -hex 32  # Pour NEXTAUTH_SECRET
openssl rand -hex 16  # Pour POSTGRES_PASSWORD
openssl rand -hex 16  # Pour REDIS_PASSWORD
```

### Déploiement

```bash
# Option A — Build sur le serveur
make deploy-build

# Option B — Pull depuis registry (après CI/CD)
IMAGE_TAG=abc1234 make deploy

# Option C — Docker Compose directement
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api npm run migration:run
```

### SSL avec Certbot (Let's Encrypt)

```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx -y

# Générer le certificat (remplacer par ton domaine)
sudo certbot --nginx -d autotraderx.ae -d www.autotraderx.ae

# Copier les certificats pour Docker
sudo cp /etc/letsencrypt/live/autotraderx.ae/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/autotraderx.ae/privkey.pem nginx/ssl/

# Renouvellement automatique
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

### Backups automatiques

```bash
# Ajouter au crontab du serveur
crontab -e

# Backup PostgreSQL tous les jours à 3h du matin
0 3 * * * cd /opt/autotraderx && make db-backup >> /var/log/atx-backup.log 2>&1

# Nettoyage des backups > 30 jours
0 4 * * * find /opt/autotraderx/backups/ -name "*.gz" -mtime +30 -delete
```

### Monitoring

```bash
# Voir les logs en production
docker compose -f docker-compose.prod.yml logs -f --tail=100

# Stats des conteneurs
docker stats

# Health check manuel
curl http://localhost:4000/health
curl http://localhost:9200/_cluster/health
```

---

## 🔧 Troubleshooting courant

### "Elasticsearch ne démarre pas"
```bash
# Augmenter la limite vm.max_map_count (Linux uniquement)
sudo sysctl -w vm.max_map_count=262144
echo "vm.max_map_count=262144" | sudo tee -a /etc/sysctl.conf
```

### "Port déjà utilisé"
```bash
# Vérifier quel processus utilise le port (ex: 5432)
sudo lsof -i :5432
# Tuer le processus ou changer le port dans docker-compose.yml
```

### "Cannot connect to database"
```bash
# Vérifier que PostgreSQL est healthy
docker compose ps postgres
docker compose logs postgres

# Ouvrir psql directement
make shell-db
```

### "Hot reload ne fonctionne pas"
```bash
# Vérifier que les volumes sont bien montés
docker compose exec api ls /app/src

# Redémarrer l'API
make restart-api
```

### Reset complet (dernier recours)
```bash
make fresh  # ⚠️ Efface toutes les données
```

---

## 📁 Structure du projet

```
autotraderx/
├── docker-compose.yml          ← Dev: tous les services
├── docker-compose.prod.yml     ← Production
├── .env.example                ← Template variables
├── Makefile                    ← Commandes make
│
├── apps/
│   ├── api/                    ← NestJS backend
│   │   ├── Dockerfile          ← Production multi-stage
│   │   ├── Dockerfile.dev      ← Dev avec hot reload
│   │   └── src/
│   └── web/                    ← Next.js 14 frontend
│       ├── Dockerfile          ← Production standalone
│       ├── Dockerfile.dev      ← Dev avec hot reload
│       └── src/
│
├── nginx/
│   ├── Dockerfile
│   └── nginx.conf              ← Reverse proxy config
│
├── infrastructure/
│   ├── postgres/init.sql       ← Schema + seed admin
│   ├── redis/redis.conf
│   └── elasticsearch/
│       └── elasticsearch.yml
│
├── .idea/                      ← IntelliJ configurations
│   ├── runConfigurations/      ← Run/Debug configs (auto-import)
│   └── dataSources.xml         ← DB connection (auto-import)
│
└── .github/
    └── workflows/deploy.yml    ← CI/CD GitHub Actions
```
