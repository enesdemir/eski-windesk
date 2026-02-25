# WindeskFM - Yerel Geliştirme Kurulumu

## 🚀 Hızlı Başlangıç (Quick Start)

### Ön Gereksinimler

| Araç | Versiyon | Açıklama |
|------|----------|----------|
| **Docker Desktop** | 4.x+ | Altyapı servisleri için gerekli |
| **Node.js** | 18.x (LTS) | Backend & Frontend çalıştırmak için |
| **npm** | 9.x+ | Paket yönetimi |

### 1️⃣ Altyapı Servislerini Başlat (Docker Compose)

```bash
# Proje kök dizininde
docker compose up -d
```

Bu komut şu servisleri ayağa kaldırır:

| Servis | Port | URL / Bağlantı | Açıklama |
|--------|------|-----------------|----------|
| **Neo4j** | 7474, 7687 | http://localhost:7474 | Graph DB (neo4j/windeskfm123) |
| **MongoDB** | 27017 | mongodb://localhost:27017 | Doküman DB (root/windeskfm123) |
| **Redis** | 6379 | localhost:6379 | Cache & Queue |
| **Kafka** | 9092 | localhost:9092 | Mesaj Kuyruğu |
| **Kafka UI** | 8090 | http://localhost:8090 | Kafka Yönetim Paneli |
| **Keycloak** | 8080 | http://localhost:8080 | IAM (admin/admin) |
| **MinIO** | 9000, 9001 | http://localhost:9001 | Object Storage (minioadmin/minioadmin123) |

### 2️⃣ Environment Dosyalarını Oluştur

```bash
bash setup-env.sh
```

Bu script tüm mikroservisler için `.env` dosyalarını otomatik oluşturur.

### 3️⃣ Keycloak Realm Yapılandırması

1. http://localhost:8080 adresine git (admin/admin)
2. Yeni realm oluştur: `windeskfm`
3. Client ekle:
   - Client ID: `ifm_facility_client`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:5173/*`
   - Web Origins: `*`

### 4️⃣ Mikroservisleri Başlat

Her servisi ayrı terminal penceresinde başlat:

```bash
# Facility Server (port 3010) - Ana tesis yönetimi
cd Facility/Server && npm install --legacy-peer-deps && npm run start:dev

# WorkOrder Server (port 3011) - İş emri yönetimi
cd WorkOrder/Server && npm install --legacy-peer-deps && npm run start:dev

# Asset Server (port 3012) - Varlık yönetimi
cd Asset/Server && npm install --legacy-peer-deps && npm run start:dev

# Users Server (port 3013) - Kullanıcı yönetimi
cd Users/Server && npm install --legacy-peer-deps && npm run start:dev

# Warehouse Server (port 3014) - Depo yönetimi
cd Warehouse/Server && npm install --legacy-peer-deps && npm run start:dev

# Employee Server (port 3015) - Çalışan yönetimi
cd Employee/Server && npm install --legacy-peer-deps && npm run start:dev

# Minio Server (port 3016) - Dosya depolama gateway
cd Minio/Server && npm install --legacy-peer-deps && npm run start:dev

# Announcement Server (port 3017) - Duyuru sistemi
cd Announcement/Server && npm install --legacy-peer-deps && npm run start:dev

# NotificationService Server (port 3018) - Bildirim servisi
cd NotificationService/Server && npm install --legacy-peer-deps && npm run start:dev

# wintegration Server (port 3019) - Entegrasyon servisi (opsiyonel)
cd wintegration/Server && npm install --legacy-peer-deps && npm run start:dev

# SiteManagement Server (port 3020) - Site yönetimi
cd SiteManagement/Server && npm install --legacy-peer-deps && npm run start:dev
```

### 5️⃣ Frontend'i Başlat

```bash
cd Facility/Client
npm install --legacy-peer-deps
npm start
# → http://localhost:5173 adresinde açılır
```

## 📊 Servis Port Haritası

| Port | Servis |
|------|--------|
| 3010 | Facility Server |
| 3011 | WorkOrder Server |
| 3012 | Asset Server |
| 3013 | Users Server |
| 3014 | Warehouse Server |
| 3015 | Employee Server |
| 3016 | Minio Server (App) |
| 3017 | Announcement Server |
| 3018 | NotificationService |
| 3019 | wintegration Server |
| 3020 | SiteManagement Server |
| 5173 | Frontend (Vite Dev Server) |
| 7474 | Neo4j Browser |
| 7687 | Neo4j Bolt |
| 8080 | Keycloak |
| 8090 | Kafka UI |
| 9000 | MinIO API |
| 9001 | MinIO Console |
| 9092 | Kafka |
| 27017| MongoDB |
| 6379 | Redis |

## 🛑 Durdurma ve Temizlik

```bash
# Altyapıyı durdur (veri saklanır)
docker compose down

# Altyapıyı durdur + tüm verileri sil
docker compose down -v

# Logları izle
docker compose logs -f
docker compose logs -f neo4j  # Tek servis logu
```

## ⚠️ Notlar

- Backend Dockerfile'larda Node 16 kullanılıyor ama lokalde Node 18 ile çalıştırılabilir
- `--legacy-peer-deps` flag'i bazı paket uyumsuzlukları nedeniyle gereklidir
- `.npmrc` dosyası private NPM registry token'ı içerir (`@signumtte/*` paketleri için)
- Keycloak realm oluşturulmadıysa servislere login yapılamaz
- Tüm servisleri aynı anda çalıştırmak yüksek RAM gerektirir (~8GB+)
- Başlangıçta sadece temel servisleri (Facility, Users, WorkOrder, Asset, Minio) başlatabilirsiniz
