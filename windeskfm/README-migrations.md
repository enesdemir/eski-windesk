# 🚀 NestJS Universal Migration System

Bu proje **Universal Migration Generator** kullanmaktadır. Tüm mikroservisler için tek bir yerden migration oluşturabilirsiniz.

## 🎯 Hızlı Başlangıç

### Migration Oluşturma

```bash
# Root dizininden herhangi bir mikroservis için migration oluştur
npm run migration:generate
```

## 📁 Migration Files Location

Her mikroserviste migration dosyaları şu konumda bulunur:
```
MicroserviceName/Server/src/migrations/files/
├── index.ts                    # Migration registry (tüm migration'ları export eder)
├── 001-example.migration.ts    # Migration dosyaları
├── 002-another.migration.ts    # İkinci migration
└── ...
```

## 📝 Örnek Kullanım

```bash
$ npm run migration:generate

🚀 Universal Migration Generator
===============================

📋 Available Microservices:
1. Asset
2. Users
3. Employee
4. Facility
5. WorkOrder
6. Announcement
7. wintegration
8. NotificationService
9. SiteManagement

🔍 Select microservice (number or name): 4
✅ Selected: Facility

📝 Migration name: add-facility-types

✅ Migration generated successfully!
🏢 Microservice: Facility
📁 File: /path/to/Facility/Server/src/migrations/files/001-add-facility-types.migration.ts
🏷️  Class: AddFacilityTypesMigration
🆔 ID: 001
```

## ⚙️ Environment Configuration

Migration otomatik çalışmasını açmak/kapatmak için:

```env
# Migration'ları uygulama başlangıcında otomatik çalıştır
MIGRATION_AUTO_RUN=true

# Migration'ları otomatik çalıştırma (manuel çalıştırma gerekir)
MIGRATION_AUTO_RUN=false
```

## 🚀 Migration API Endpoints

### Manuel Migration Çalıştırma

```http
POST /migrations/run
```

**Örnek Kullanım:**
```bash
# Bekleyen tüm migration'ları çalıştır
curl -X POST http://localhost:3010/migrations/run \
  -H "Content-Type: application/json"

# Response:
{
  "message": "Migrations completed successfully",
  "executed": [
    {
      "id": "002",
      "name": "add-facility-types", 
      "status": "COMPLETED",
      "executedAt": "2024-01-16T15:30:00.000Z"
    }
  ]
}
```

### Migration Status Kontrolü

```http
# Özet durum bilgisi
GET /migrations/status

# Detaylı migration listesi ile sistem sağlık kontrolü
GET /migrations/health
```

**Status Endpoint Örneği:**
```bash
curl http://localhost:3010/migrations/status

# Response:
{
  "totalMigrations": 2,
  "pendingMigrations": 0,
  "completedMigrations": 2,
  "failedMigrations": 0
}
```

**Health Endpoint Örneği:**
```bash
curl http://localhost:3010/migrations/health

# Response:
{
  "status": "healthy",
  "migrations": [
    {
      "id": "001",
      "name": "initial-setup",
      "status": "COMPLETED",
      "executedAt": "2024-01-15T10:00:00.000Z"
    },
    {
      "id": "002", 
      "name": "add-facility-types",
      "status": "PENDING",
      "executedAt": null
    }
  ]
}
```

Dönen durum değerleri:
- `PENDING`: Henüz çalıştırılmadı
- `RUNNING`: Şu anda çalışıyor
- `COMPLETED`: Başarıyla tamamlandı
- `FAILED`: Hata ile sonlandı
- `ROLLED_BACK`: Geri alındı

## ⏪ Rollback Migrations

### API Endpoint

```http
# Rollback migration
POST /migrations/rollback/002?force=false

# Force rollback
POST /migrations/rollback/002?force=true
```

**Rollback Örnekleri:**
```bash
# Normal rollback (sadece çalıştırılmış migration'lar)
curl -X POST "http://localhost:3010/migrations/rollback/002?force=false" \
  -H "Content-Type: application/json"

# Force rollback (tüm migration'lar)
curl -X POST "http://localhost:3010/migrations/rollback/002?force=true" \
  -H "Content-Type: application/json"

# Response:
{
  "message": "Migration 002 rolled back successfully",
  "migration": {
    "id": "002",
    "name": "add-facility-types",
    "status": "ROLLED_BACK",
    "rolledBackAt": "2024-01-16T16:00:00.000Z"
  }
}
```

### Force Flag Açıklaması

- **force=false** (varsayılan): Sadece daha önce çalıştırılmış migration'ları rollback etmeye izin verir
- **force=true**: Henüz çalıştırılmamış migration'ları da rollback etmeye izin verir

⚠️ **Dikkat**: Force kullanırken dikkatli olun, beklenmeyen sonuçlara sebep olabilir.

## 🛠️ Best Practices

### ✅ Do's

- **Always implement both `up()` and `down()` methods** - Rollback desteği kritiktir
- **Use descriptive migration names** - Açıklayıcı isimler kullanın
- **Test rollbacks before deploying** - Deploy öncesi rollback testleri yapın
- **Keep migrations atomic** - Migration'lar tek seferde tamamlanmalı (all-or-nothing)
- **Use transactions for complex operations** - Karmaşık işlemler için transaction kullanın
- **Use the Universal Migration Generator** - Tek generator kullanın
- **Test in development first** - Önce development ortamında test edin

### ❌ Don'ts

- **Don't modify existing migration files after deployment** - Deploy sonrası dosya değiştirmeyin
- **Don't skip migration IDs** - Sequential numaralama kullanın (001, 002, 003...)
- **Don't forget to export in index.ts** - Universal generator otomatik yapar
- **Don't hardcode values** - Parametrik sorgular kullanın

### 🎯 Migration Strategy

1. **Development**: Universal generator ile migration oluştur
2. **Testing**: Development ortamında test et
3. **Staging**: Staging ortamında rollback dahil test et
4. **Production**: Production'a deploy et