# 🏢 WindeskFM - Proje Analiz Raporu

**Rapor Tarihi:** 2026-02-18  
**Proje Adı:** WindeskFM (IFM - Integrated Facility Management)  
**Geliştirici/Sahip:** SIGNUMTTE (Winnext)  
**Lisans:** Apache License 2.0  
**Repository:** [github.com/winnext/IFM](https://github.com/winnext/IFM)

---

## 📋 İçindekiler

1. [Genel Bakış](#genel-bakış)
2. [Proje Amacı](#proje-amacı)
3. [Mimari Yapı](#mimari-yapı)
4. [Teknoloji Stack](#teknoloji-stack)
5. [Mikroservisler](#mikroservisler)
6. [Frontend (Client)](#frontend-client)
7. [Veritabanı Altyapısı](#veritabanı-altyapısı)
8. [Entegrasyon Servisleri](#entegrasyon-servisleri)
9. [DevOps & CI/CD](#devops--cicd)
10. [Test Altyapısı](#test-altyapısı)
11. [Güvenlik & Kimlik Doğrulama](#güvenlik--kimlik-doğrulama)
12. [Araçlar & Scriptler](#araçlar--scriptler)
13. [Dosya / Klasör Yapısı](#dosya--klasör-yapısı)
14. [Ortam Yönetimi](#ortam-yönetimi)
15. [Modül Detayları](#modül-detayları)
16. [Sonuç ve Değerlendirme](#sonuç-ve-değerlendirme)

---

## Genel Bakış

**WindeskFM**, büyük ölçekli **Tesis Yönetimi (Facility Management / CAFM)** yazılımıdır. Proje, bir monorepo yaklaşımıyla organize edilmiş olup, **mikroservis mimarisi** üzerine kurulmuştur. Her bir iş alanı (tesis, varlık, iş emri, kullanıcı, çalışan vb.) bağımsız bir NestJS mikroservisi olarak çalışmaktadır. Proje, tek bir React (Vite) frontend uygulaması ile tüm bu servisleri tek bir arayüzde birleştirir.

Proje, **Kütahya Şehir Hastanesi** gibi büyük kurumlarda aktif olarak kullanılmaktadır (`windeskfm-prod.kutahyash.com` domain'i bu durumu doğrulamaktadır).

---

## Proje Amacı

WindeskFM, kapsamlı bir **Bilgisayar Destekli Tesis Yönetimi (CAFM - Computer-Aided Facility Management)** sistemidir. Aşağıdaki temel iş süreçlerini dijitalleştirmeyi amaçlar:

| Alan | Açıklama |
|------|----------|
| **Tesis Yapı Yönetimi** | Bina, blok, kat, bölge, oda/mahal yapılarının hiyerarşik yönetimi |
| **Varlık Yönetimi (Asset)** | Ekipman, sistem ve bileşenlerin takibi, QR kod yönetimi, performans analizi |
| **İş Emri Yönetimi (Work Order)** | Arıza bildirimi, planlı/plansız bakım, iş akışları, görev atamaları |
| **Bakım Planlama (Maintenance)** | Periyodik bakım planlaması, takvim yönetimi, checklist'ler |
| **Çalışan Yönetimi (Employee)** | İK süreçleri, iş başvurusu, personel envanter yönetimi |
| **Kullanıcı Yönetimi (Users)** | Rol tabanlı erişim, Keycloak entegrasyonu, organizasyon yapıları |
| **HelpDesk / Call Center** | Son kullanıcı destek talepleri, şikayet yönetimi |
| **Depo Yönetimi (Warehouse)** | Malzeme stok takibi, transferler, alarm ayarları |
| **Bildirim Sistemi** | E-posta, SMS, push notification, WebSocket anlık bildirimler |
| **Duyuru Sistemi (Announcement)** | Kurum içi duyuru ve haber yönetimi |
| **SLA Yönetimi** | Servis seviye anlaşmaları ve performans takibi |
| **Bütçe & Finans** | Site bazlı bütçe yönetimi, harcama takibi |
| **Raporlama & Analitik** | Superset entegrasyonu, dashboard'lar, performans raporları |
| **BMS Entegrasyonu** | Siemens Desigo CC bina otomasyon sistemi entegrasyonu |
| **SAP Entegrasyonu** | SAP RE-FX (Gayrimenkul yönetimi) modülü ile veri senkronizasyonu |
| **Survey / Anket** | LimeSurvey entegrasyonu ile anket yönetimi | - basit bir evet hayır için istenmiyor. çok basit yapalım.
| **Kat Planı (Floor Plan)** | 3D mekan yönetimi (Smplrspace entegrasyonu) |

---

## Mimari Yapı

### Genel Mimari Diyagram

```
┌──────────────────────────────────────────────────────────────┐
│                    Facility/Client (React + Vite)            │
│            SPA - Tüm servisleri tek arayüzde birleştirir     │
│  PrimeReact + MUI + WindeskUI + Apollo GraphQL + Redux/Zustand│
└─────────────┬──────────────────────────────────┬─────────────┘
              │ REST API / GraphQL                │
              ▼                                   ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐
│  Facility Server    │  │  Asset Server        │  │  Users Server    │
│  (NestJS + Neo4j)   │  │  (NestJS + Neo4j)   │  │  (NestJS + Neo4j)│
│  port: env.APP_PORT │  │                     │  │                  │
└──────────┬──────────┘  └──────────┬──────────┘  └────────┬─────────┘
           │                        │                       │
┌──────────┴──────────┐  ┌──────────┴──────────┐  ┌────────┴─────────┐
│  WorkOrder Server   │  │  Employee Server    │  │Notification Svc  │
│  (NestJS + Neo4j)   │  │  (NestJS + Neo4j)   │  │(NestJS + Neo4j)  │
│  DMN Engine, SLA    │  │  İK, İş başvuru     │  │Email, SMS, Socket│
└──────────┬──────────┘  └──────────┬──────────┘  └────────┬─────────┘
           │                        │                       │
┌──────────┴──────────┐  ┌──────────┴──────────┐  ┌────────┴─────────┐
│  Announcement Svc   │  │  SiteManagement Svc │  │  Minio Server    │
│  (NestJS + Neo4j)   │  │  (NestJS + Neo4j)   │  │  (NestJS)        │
│  Duyuru Yönetimi    │  │  Site, Bütçe, Borç  │  │  Dosya Depolama  │
└──────────┬──────────┘  └──────────┬──────────┘  └────────┬─────────┘
           │                        │                       │
┌──────────┴──────────┐  ┌──────────┴──────────┐            │
│  wintegration Svc   │  │  Warehouse Server   │            │
│  SAP, Siemens, YYS  │  │  Depo & Alarm       │            │
│  Harici Entegrasyon │  │  Yönetimi            │            │
└─────────────────────┘  └─────────────────────┘            │
                                                             │
          ┌──────────────────────────────────────────────────┘
          ▼
┌────────────────────────────────────────────────────────┐
│                    ALTYAPI SERVİSLERİ                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │  Neo4j   │  │ MongoDB  │  │  Redis   │  │ Kafka  │ │
│  │ Graph DB │  │ Document │  │  Cache   │  │ MsgBrk │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │Keycloak  │  │  MinIO   │  │  Vault   │  │ Sentry │ │
│  │  IAM     │  │  Object  │  │ Secret   │  │ Error  │ │
│  │          │  │  Storage │  │  Mgmt    │  │ Track  │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
└────────────────────────────────────────────────────────┘
```

### Mimari Özellikler

- **Monorepo**: Tüm mikroservisler ve frontend tek bir repository'de yönetilir.
- **Mikroservis Mimarisi**: Her iş alanı bağımsız bir NestJS uygulaması olarak çalışır.
- **Event-Driven**: Kafka mesaj kuyruğu ile servisler arası asenkron iletişim.
- **Graph Database**: Ana veritabanı olarak Neo4j kullanılır (hiyerarşik yapılar için ideal).
- **Document Store**: MongoDB, sınıflandırma ve meta veri depolaması için kullanılır.
- **Multi-tenant**: Keycloak realm tabanlı çoklu kiracı desteği.
- **Feature Flag**: `@signumtte/flag-sdk` ile özellik bayrakları (feature flag) yönetimi.

---

## Teknoloji Stack

### Backend

| Teknoloji | Versiyon | Kullanım Amacı |
|-----------|----------|----------------|
| **Node.js** | 16/18 | Runtime |
| **NestJS** | ^9.4.2 | Backend framework |
| **TypeScript** | ^4.3.5 | Programlama dili |
| **Neo4j** | 5.x | Graph veritabanı (ana veri deposu) |
| **MongoDB** | (Mongoose ^6) | Doküman veritabanı (sınıflandırma) |
| **Redis** | v3/ioredis 5 | Cache ve kuyruk yönetimi |
| **Kafka (KafkaJS)** | ^1.16.0 | Mesaj kuyruğu / Event bus |
| **GraphQL** | ^16.x (Apollo Server) | API katmanı (Neo4j ile entegre) |
| **Swagger** | @nestjs/swagger ^6.3 | REST API dokümantasyonu |
| **Keycloak** | nest-keycloak-connect | Kimlik doğrulama & yetkilendirme |
| **Bull** | ^4.x | Background job queues |
| **Sentry** | @sentry/nestjs ^8.x | Hata izleme / monitoring |
| **Pino** | ^7.6.2 | Structured logging |
| **Winston** | ^3.11.0 | Gelişmiş loglama |
| **Prometheus** | prom-client ^15 | Metrik toplama |
| **i18n** | nestjs-i18n ^9 | Çoklu dil desteği |
| **ExcelJS** | ^4.3.0 | Excel import/export |
| **OGM (Object-Graph Mapper)** | sgnm-neo4j/sgnm-graphql-ogm | Neo4j için ORM benzeri katman |

### Frontend

| Teknoloji | Versiyon | Kullanım Amacı |
|-----------|----------|----------------|
| **React** | ^18.2.0 | UI framework |
| **Vite** | ^5.2.11 | Build tool |
| **TypeScript** | ^4.6.2 | Programlama dili |
| **PrimeReact** | ^9.5.0 | UI component library (ana kütüphane) |
| **MUI (Material UI)** | ^6.1.6 | UI component library (ek kullanım) |
| **@windesk/windeskui** | ^1.21.0 | Şirkete özel UI kütüphanesi |
| **Apollo Client** | ^3.11.1 | GraphQL istemcisi |
| **Redux Toolkit** | ^1.8.0 | State yönetimi |
| **Zustand** | ^5.0.1 | Hafif state yönetimi |
| **React Router** | v6 | Routing |
| **React Hook Form** | ^7.27.1 | Form yönetimi |
| **Yup / Zod** | ^0.32 / ^3.24 | Form validasyon |
| **Framer Motion** | ^11.x | Animasyonlar |
| **i18next** | ^21.9.1 | Çoklu dil desteği |
| **Chart.js** | ^3.7.1 | Grafik ve veri görselleştirme |
| **Keycloak JS** | ^25.0.2 | Kimlik doğrulama istemcisi |
| **SurveyJS** | ^1.11.4 | Anket oluşturucu |
| **@smplrspace/smplr-loader** | ^2.25.2 | 3D kat planı görselleştirme |
| **@superset-ui/embedded-sdk** | ^0.1.0 | Apache Superset dashboard embed |
| **Novu** | ^0.17.2 | Bildirim merkezi |
| **OpenAI** | ^4.77.0 | AI/LLM entegrasyonu |
| **LangChain** | @langchain/core ^0.3.26 | AI agent altyapısı |
| **DMN.js** | ^14.1.5 | Decision Model Notation engine |
| **JsPDF** | ^2.5.2 | PDF oluşturma |
| **React Big Calendar** | ^1.11.0 | Takvim bileşeni |
| **React Beautiful DnD** | ^13.1.0 | Sürükle-bırak |
| **React Dropzone** | ^14.2.3 | Dosya yükleme |

### Altyapı

| Teknoloji | Kullanım Amacı |
|-----------|----------------|
| **Docker** | Konteynerleştirme |
| **HashiCorp Vault** | Secret yönetimi (.env dosyaları) |
| **MinIO** | Object storage (dosya depolama) |
| **Apache Kafka** | Event streaming / mesaj kuyruğu |
| **Redis** | Cache ve session yönetimi |
| **Keycloak** | Identity & Access Management (IAM) |
| **Apache Superset** | BI / Raporlama |
| **Sentry** | Application Performance Monitoring |
| **Loki (Grafana)** | Log toplama (pino-loki) |
| **Hasura** | GraphQL gateway (compose altında yapılandırılmış) |
| **GitHub Actions** | CI/CD pipeline |
| **BugBug.io** | E2E test otomasyon servisi |
| **Cypress** | Yerel E2E test framework |

---

## Mikroservisler

### 1. 🏗️ Facility Server
**Konum:** `Facility/Server/`  
**Açıklama:** Ana tesis yönetimi servisi. En kapsamlı mikroservistir.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `facility` | Ana tesis CRUD işlemleri |
| `facility-structures` | Bina, blok, kat, oda yapıları (45 dosya - en yoğun modül) |
| `facility-operations` | Tesis operasyonel süreçleri |
| `classification` | Sınıflandırma ve kategorizasyon |
| `contact` | İletişim bilgileri yönetimi |
| `organization` | Organizasyon yapıları |
| `jointspace` | Ortak alan yönetimi |
| `zone` | Bölge/alan yönetimi |
| `floor-plan` | Kat planı yönetimi |
| `warehouse` | Depo (tesis tarafındaki referans) |
| `allStructure` | Tüm yapıların birleşik görünümü |
| `migrations` | Veritabanı migration yönetimi (20 dosya) |
| `graphql` | GraphQL şema ve resolver'lar |
| `kiramenKatibin` | Audit trail / geçmiş takibi (16 dosya) |
| `redis` | Cache yönetimi |
| `messagebroker` | Kafka entegrasyonu |

### 2. 🖥️ Asset Server
**Konum:** `Asset/Server/`  
**Açıklama:** Varlık (ekipman, bileşen, malzeme) yönetimi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `component` | Ekipman bileşenleri (19 dosya) |
| `resources` | Kaynak yönetimi (17 dosya) |
| `sat` | Satın alma / tedarik (40 dosya) |
| `spare` | Yedek parça yönetimi (24 dosya) |
| `systems` | Sistem yönetimi (20 dosya) |
| `classification` | Varlık sınıflandırma |
| `organization` | Organizasyon yapıları |
| `services` | Servis yönetimi |
| `types` | Varlık tip tanımları (19 dosya) |
| `migrations` | Veritabanı migration'ları |

### 3. 👤 Users Server
**Konum:** `Users/Server/`  
**Açıklama:** Kullanıcı ve yetkilendirme yönetimi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `users` | Kullanıcı CRUD ve profil yönetimi (46 dosya) |
| `role` | Rol tabanlı erişim kontrolü (RBAC) |
| `activation` | Hesap aktivasyonu |
| `inventory` | Kullanıcı envanter yönetimi (15 dosya) |
| `classification` | Kullanıcı sınıflandırma |
| `employee-operations` | Çalışan-kullanıcı bağlantıları |
| `cron` | Zamanlanmış görevler |
| `audit-log` | İşlem geçmişi loglama |
| `organization` | Organizasyon yapıları |
| `migrations` | Veritabanı migration'ları (18 dosya) |

### 4. 📋 WorkOrder Server
**Konum:** `WorkOrder/Server/`  
**Açıklama:** İş emri yönetim sistemi. Projenin en karmaşık backend servisi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `task` | Görev yönetimi (39 dosya - en büyük modül) |
| `workspace` | Çalışma alanı yönetimi (34 dosya) |
| `workflow` | İş akışı motoru (20 dosya) |
| `checkLists` | Kontrol listeleri (20 dosya) |
| `checkitems` | Kontrol maddeleri (16 dosya) |
| `support` | Destek servisleri (13 dosya) |
| `sla` | SLA tanımları ve takibi (12 dosya) |
| `slaCalendar` | SLA takvim yönetimi (11 dosya) |
| `scheduler` | Zamanlayıcı / cron (12 dosya) |
| `task-type` | Görev tip tanımları (13 dosya) |
| `taskEntregrator` | Görev entegrasyon katmanı (10 dosya) |
| `resources` | Kaynak yönetimi (18 dosya) |
| `maintenance` | Bakım yönetimi (14 dosya) |
| `call` | Çağrı merkezi entegrasyonu (10 dosya) |
| `dmn` | DMN (Decision Model Notation) motoru (15 dosya) |
| `regulations` | Mevzuat ve düzenlemeler (8 dosya) |
| `classification` | Sınıflandırma |
| `kiramenKatibin` | Audit trail (16 dosya) |
| `migrations` | Veritabanı migration'ları (42 dosya - en çok migration) |

**Özel Özellikler:**
- `@cortex-js/compute-engine` ile matematik formül hesaplama
- `stx-dmn-eval-js` ile karar tablosu (DMN) değerlendirme
- `date-holidays` ve `turkish-holidays-lib` ile tatil takvimi entegrasyonu
- `cron-parser` ile zamanlanmış görevler
- Bull queue ile arka plan iş yönetimi

### 5. 👨‍💼 Employee Server
**Konum:** `Employee/Server/`  
**Açıklama:** Çalışan ve İK yönetimi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `employee-operations` | Çalışan operasyonları (13 dosya) |
| `job-application` | İş başvuru yönetimi (15 dosya) |
| `classification` | Çalışan sınıflandırma |
| `company` | Şirket bilgileri |
| `audit-log` | İşlem loglama |
| `migrations` | Veritabanı migration'ları (16 dosya) |

### 6. 📢 Announcement Server
**Konum:** `Announcement/Server/`  
**Açıklama:** Kurumsal duyuru ve haber sistemi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `announcement` | Duyuru CRUD işlemleri (14 dosya) |
| `organization` | Organizasyon yapıları |
| `migrations` | Veritabanı migration'ları |

### 7. 🔔 NotificationService Server
**Konum:** `NotificationService/Server/`  
**Açıklama:** Merkezi bildirim yönetim servisi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `notification` | Bildirim gönderme ve yönetimi (15 dosya) |
| `email-template` | E-posta şablon yönetimi (10 dosya) |
| `mobile-notification-template` | Mobil bildirim şablonları |
| `mail` | E-posta gönderimi (8 dosya) |
| `sms` | SMS gönderimi (13 dosya) |
| `socket` | WebSocket gerçek zamanlı bildirimler (5 dosya) |
| `elasticsearch-log` | Elasticsearch log entegrasyonu |
| `redis` | Cache yönetimi |
| `migrations` | Veritabanı migration'ları |

### 8. 🏘️ SiteManagement Server
**Konum:** `SiteManagement/Server/`  
**Açıklama:** Site/kampüs yönetimi ve finansal işlemler.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `site` | Site yönetimi (10 dosya) |
| `budget` | Bütçe yönetimi (10 dosya) |
| `budgetTree` | Bütçe hiyerarşisi (10 dosya) |
| `debt` | Borç yönetimi |
| `expense` | Harcama takibi |
| `document` | Doküman yönetimi |
| `period` | Dönem yönetimi |
| `person` | Kişi bilgileri |
| `company` | Şirket yönetimi |
| `announcement` | Site bazlı duyurular |
| `limeSurvey` | LimeSurvey anket entegrasyonu |
| `equation` | Hesaplama formülleri |
| `migrations` | Veritabanı migration'ları |

### 9. 📁 Minio Server
**Konum:** `Minio/Server/`  
**Açıklama:** Dosya yükleme ve nesne depolama gateway servisi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `file-upload` | Dosya yükleme API |
| `image-processing` | Görüntü işleme |
| `minio-client` | MinIO bağlantı istemcisi |
| `messagebroker` | Kafka entegrasyonu |

### 10. 🏭 Warehouse Server
**Konum:** `Warehouse/Server/`  
**Açıklama:** Depo ve stok yönetimi.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `Warehouse` | Depo operasyonları |
| `AlarmSetting` | Stok alarm ayarları |
| `migrations` | Veritabanı migration'ları |

### 11. 🔗 wintegration Server
**Konum:** `wintegration/Server/`  
**Açıklama:** Harici sistem entegrasyon servisi. En kritik entegrasyon noktası.

**Modüller:**
| Modül | Açıklama |
|-------|----------|
| `sap` | SAP RE-FX entegrasyonu (25 dosya - en büyük modül) |
| `siemens` | Siemens Desigo CC BMS entegrasyonu (13 dosya) |
| `desigoCC` | Desigo CC özel işlemler |
| `yys` | YYS (Yönetim Yapı Sistemi) entegrasyonu (14 dosya) |
| `taskEntregrator` | İş emri entegrasyonu |
| `workorderListener` | İş emri event listener |
| `announcementListener` | Duyuru event listener |
| `facilityManagement` | Tesis yönetimi entegrasyonu |
| `classification` | Sınıflandırma |
| `ntlm-handler` | NTLM kimlik doğrulama (Windows entegrasyonları) |
| `dmn` | DMN karar tablosu |
| `kiramenKatibin` | Audit trail |
| `migrations` | Veritabanı migration'ları |

**SAP Entegrasyon Detayı:**
- SAP RE-FX (Real Estate Flexible) modülü ile çift yönlü veri senkronizasyonu
- Mahal (Rental Object), Blokgrup (Building), Ölçüm verileri senkronizasyonu
- Transaction tipi: Create, Update, Block, Unblock
- Benzersiz TRANSACTION_ID ile her işlem izlenebilir

---

## Frontend (Client)

**Konum:** `Facility/Client/`  
**Framework:** React 18 + Vite 5  
**UI Kütüphaneleri:** PrimeReact + MUI + WindeskUI

### Sayfa Sayısı ve Modüller

Client'ta toplam **115+ sayfa** bulunmaktadır. Başlıca modüller:

| Kategori | Sayfalar |
|----------|----------|
| **Tesis Yönetimi** | FacilityStructure, FacilityStructureNew, Block, FloorPlan, JointSpace, Spaces, Zone |
| **Varlık Yönetimi** | AssetComp, AssetLibrary, Component, SystemComponent, Systems, StructureAsset |
| **İş Emri** | WorkOrderGraphQL, WorkOrderSearch, WorkSpaces, TaskTree, TechnicalTaskTree |
| **HelpDesk** | HelpDesk, HelpDeskSearch, TechnicalHelpDesk, SupportHelpDesk, CallCenter, ComplaintList |
| **Bakım** | Maintenance Schedule, MaintenancePlanning, MaintenancePlanningDetail, MaintenanceTasksSearch |
| **SLA** | SLA, SLA-Calendar, SLA Penalty Parameters, SLAOverviewDashboard |
| **Kullanıcı/Çalışan** | Users, Employee, HumanResources, SessionManagement, EndUser |
| **Depo/Malzeme** | Warehouse, WareHouseOperations, Spares, PurchaseRequest, MaterialConsumption, MaterialInfo, MaterialReturn, MyWarehouse, MyInventory |
| **Site Yönetimi** | SitesManagement, SitesTechnical, SiteBudgets, SiteBudgetDetail, SiteHome, SitePlan |
| **Finans** | Budget, SiteEquation, SiteExemption |
| **İletişim** | Contact, Company |
| **Raporlama** | Analytics, Reports, Dashboard, MyPerformance, MaintenancePerformance, OperationHelpDeskDashboard |
| **Tanımlamalar** | Definitions, Classifications, Types, CheckList, Services, Resources |
| **Bildirim** | NotificationTemplates, Announcement, Email |
| **Ziyaretçi** | SiteVisitorTracking |
| **Form Builder** | FormBuilder, FormBuilderV2, FormGenerate |
| **Anket** | LimeSurvey |
| **DMN** | Dmn (Karar tablosu editörü) |
| **Kimlik Kartı** | IdCardBuilder, IdCardList |
| **Takvim** | CustomCalendar, MyCalendar, SupportCalendar, TechnicalCalendar |
| **Admin** | AdminPanel, AdminPanel_Deprecated_V2, AppInfo, Languages |
| **AI / LLM** | OpenAI & LangChain entegrasyonu |

### Frontend Mimari Özellikleri

- **Build:** Vite 5 ile build, esbuild ile production minification
- **State Management:** Redux Toolkit + Zustand (dual state yönetimi)
- **API Layer:** Apollo Client (GraphQL) + Axios (REST)
- **Routing:** React Router v6
- **Form:** React Hook Form + Yup/Zod validasyonu
- **i18n:** i18next ile çoklu dil desteği
- **3D:** @smplrspace/smplr-loader ile 3D kat planı
- **Kimlik Doğrulama:** Keycloak JS
- **BI/Dashboard:** Superset Embedded SDK
- **Takvim:** React Big Calendar
- **PDF:** JsPDF + JsPDF-AutoTable
- **QR/Barkod:** JSBarcode, qrcode
- **Grafik:** Chart.js
- **Tema:** PrimeFlex + tema CSS dosyaları (light/dark)

---

## Veritabanı Altyapısı

### Neo4j (Graph Database) - Ana Veritabanı
- Tüm servisler Neo4j graph veritabanını ana veri deposu olarak kullanır
- **OGM (Object-Graph Mapper)** katmanı: `@signumtte/sgnm-neo4j` ve `sgnm-graphql-ogm`
- Hiyerarşik yapılar (bina > blok > kat > oda) graph ilişkilerle modellenmiştir
- GraphQL otomatik şema oluşturma (Neo4j → GraphQL)

### MongoDB - Yardımcı Veritabanı
- Sınıflandırma ve meta veri depolaması
- Her servis için ayrı database tanımı (FACILITY_DB_NAME, CLASSIFICATION_DB_NAME vb.)

### Redis - Cache & Queue
- API yanıt cache'lemesi (HttpCacheInterceptor)
- Bull job queue backend'i
- Session yönetimi
- Feature flag cache

### Migration Sistemi
- Özel geliştirilen **Universal Migration Generator** sistemi
- Root dizinden `npm run migration:generate` ile herhangi bir servis için migration oluşturma
- Auto-run özelliği (uygulama başlangıcında otomatik çalışma)
- REST API üzerinden manuel çalıştırma ve rollback desteği
- Durum takibi: PENDING, RUNNING, COMPLETED, FAILED, ROLLED_BACK
- Her servisin kendi migration dosyaları: `ServerName/Server/src/migrations/files/`

---

## Entegrasyon Servisleri

### SAP RE-FX Entegrasyonu
- `wintegration/Server/src/sap/` modülü ile yönetilir
- Mahal (Rental Object), Blokgrup (Building) senkronizasyonu
- İşlem tipleri: Create (1), Update (2), Block (3), Unblock (4)
- Benzersiz TRANSACTION_ID ile izlenebilirlik
- NTLM kimlik doğrulama desteği (Windows tabanlı SAP sistemleri için)

### Siemens Desigo CC (BMS)
- `wintegration/Server/src/siemens/` ve `desigoCC/` modülleri
- Bina otomasyon sistemi entegrasyonu
- BMS Actions frontend sayfası üzerinden yönetim

### Novu Bildirim Sistemi
- `@novu/node` backend SDK
- `@novu/notification-center` frontend widget
- Multi-channel bildirimler (email, SMS, in-app, push)

### Apache Superset
- Frontend'e embed edilen dashboard'lar
- `@superset-ui/embedded-sdk` ile entegrasyon

### Smplrspace (3D Mekan)
- `@smplrspace/smplr-loader` ile 3D kat planı görselleştirme
- Floor Plan sayfasında interaktif bina navigasyonu

### LimeSurvey
- Anket oluşturma ve toplama
- `SiteManagement/Server/src/limeSurvey/` modülü ile backend entegrasyonu

### AI & LLM
- OpenAI API entegrasyonu (`openai` ^4.77.0)
- LangChain framework (`@langchain/core`, `@langchain/langgraph-sdk`)
- Frontend'te AI-powered özellikler

---

## DevOps & CI/CD

### GitHub Actions Workflows

| Workflow | Dosya | Açıklama |
|----------|-------|----------|
| **BugBug.io E2E Tests** | `bugbugio.yml` | Uzak E2E test otomasyonu (chrome/firefox/safari) |
| **Production Release** | `create_prod_release.yml` | Production build ve dağıtım |
| **Development Build** | `develop_atomic_build.yml` | Atomic development build'leri |
| **Production Encode** | `encode_prod.yml` | Kod obfuscation ve NPM paket yayımlama |

### Docker Yapılandırması

**Backend Dockerfile** (örnek: Facility Server):
- Multi-stage build (builder + runtime)
- Base image: `node:16-alpine`
- Java JRE 17 kurulumu (OGM/Neo4j araçları için)
- Port: 3000

**Frontend Dockerfile** (Facility Client):
- Multi-stage build
- Base image: `node:18-alpine`
- `npx serve -s dist` ile static dosya sunumu
- Node.js max memory: 4GB

### Docker Compose Servisleri (`compose/`)
- **Kafka**: docker-compose.yaml + kafkaui_config.yaml
- **Red Panda**: Kafka alternatifi konfigürasyonu
- **MongoDB**: mongodb.yaml
- **Redis**: redis.yaml
- **Vault**: Secret yönetimi konfigürasyonu
- **Hasura**: GraphQL gateway konfigürasyonu

### Kod Obfuscation & NPM Publishing (`encode.sh`)
- Belirli servisler (Facility, Asset, Users, WorkOrder, Minio, Employee, Warehouse) obfuscate edilir
- JavaScript Obfuscator ile kaynak kod koruması
- NPM private registry'ye `@signumtte/windesk-*` olarak yayımlanır
- Otomatik sürüm artırma (semver patch increment)

---

## Test Altyapısı

### Test Araçları

| Araç | Kapsam |
|------|--------|
| **Jest** | Backend unit/integration testleri |
| **Cypress** | Yerel E2E testler (viewport: 1920x1080) |
| **BugBug.io** | Cloud-based E2E test otomasyonu |
| **Testing Library** | Frontend bileşen testleri |
| **Supertest** | HTTP endpoint testleri |
| **@automock** | NestJS servis mocking (WorkOrder) |

### Test Otomasyon Projeleri (`TestAutomation/`)
| Proje | Dosya Sayısı | Açıklama |
|-------|-------------|----------|
| `WindeskFMOtomasyon` | 984 dosya | Ana UI otomasyon test suite'i |
| `WindeskMobilOtomasyon` | 40 dosya | Mobil uygulama testleri |
| `WindeskRestAssured` | 25 dosya | REST API testleri (Java REST Assured) |

---

## Güvenlik & Kimlik Doğrulama

### Keycloak Entegrasyonu
- **Server tarafı:** `nest-keycloak-connect` modülü ile entegrasyon
- **Client tarafı:** `keycloak-js` ^25.0.2
- Realm-based multi-tenant yapı
- RBAC (Role-Based Access Control)
- JWT Bearer token doğrulama
- Client: `ifm_facility_client`
- `WorkOrder/keycloakRoleCreate.js` ile programatik rol oluşturma

### Güvenlik Özellikleri
- **Sentry** ile production error tracking ve profiling
- **CORS** yapılandırması (tüm origins'e açık - geliştirme konfigürasyonu)
- **Realm Interceptor** ile multi-tenant veri izolasyonu
- **Audit Trail** (`kiramenKatibin` modülleri) ile tüm işlem geçmişi kaydı
- **HashiCorp Vault** ile secret management

---

## Araçlar & Scriptler

### Root Level Scriptler

| Script | Komut | Açıklama |
|--------|-------|----------|
| **Vault Env Sync** | `npm run get-env` | Vault'tan .env dosyalarını indir |
| **Vault Env Write** | `npm run set-env` | .env dosyalarını Vault'a yaz |
| **Migration Generator** | `npm run migration:generate` | Mikroservis migration oluşturucu |
| **Encode & Publish** | `bash encode.sh` | Kod obfuscation + NPM publish |
| **Update Script** | `update.ts` | Kullanıcı fotoğraflarını Employee'lere bağlama (toplu) |

### Vault Entegrasyonu (`gulpfile.mjs`)
- Ortam seçimi: `ifm`, `ifm_test_db`, `ifm_client_dev`, `joint`
- Servis seçimi: Tümü veya tek tek
- Vault'tan çekme ve Vault'a yazma (çift yönlü senkronizasyon)
- Var olan .env dosyasının otomatik yedeklenmesi (.env.bak)

### Keycloak Rol Yönetimi (`WorkOrder/keycloakRoleCreate.js`)
- Programatik Keycloak rol oluşturma
- CRUD bazlı rol yapısı (Create/Read/Update/Delete)
- İş alanı bazlı roller: Workorder, Issue, Asset Component, Material, Resource, Warehouse, Maintenance, Checklist, SLA, Architecture, Contact, User, Workspace, Facility

---

## Dosya / Klasör Yapısı

```
windeskfm/
├── .github/                    # CI/CD workflow'ları
│   ├── workflows/
│   │   ├── bugbugio.yml        # E2E test otomasyonu
│   │   ├── create_prod_release.yml
│   │   ├── develop_atomic_build.yml
│   │   └── encode_prod.yml
│   └── pull_request_template.md
├── .husky/                     # Git hooks
├── .vscode/                    # VSCode ayarları
├── compose/                    # Docker Compose yapılandırmaları
│   ├── hasura/                 # Hasura GraphQL Engine
│   ├── kafka/                  # Kafka / Red Panda
│   ├── vault/                  # HashiCorp Vault
│   ├── mongodb.yaml
│   └── redis.yaml
├── cypress/                    # Cypress E2E testler
├── Facility/                   # 🏗️ Ana Tesis Yönetimi
│   ├── Client/                 # React Frontend (2900+ dosya)
│   │   ├── src/
│   │   │   ├── pages/          # 115+ sayfa modülü
│   │   │   ├── components/     # Paylaşılan bileşenler
│   │   │   ├── graphql/        # GraphQL sorguları
│   │   │   ├── hooks/          # Custom React hook'lar
│   │   │   ├── services/       # API servisleri
│   │   │   ├── features/       # Feature modülleri
│   │   │   ├── context/        # React context'ler
│   │   │   ├── layouts/        # Sayfa layout'ları
│   │   │   └── ...
│   │   └── vite.config.ts
│   └── Server/                 # NestJS Backend (352 dosya)
│       └── src/
│           ├── facility/
│           ├── facility-structures/
│           ├── classification/
│           ├── graphql/
│           ├── migrations/
│           └── ...
├── Asset/                      # 🖥️ Varlık Yönetimi
│   └── Server/                 # (336 dosya)
├── Users/                      # 👤 Kullanıcı Yönetimi
│   └── Server/                 # (285 dosya)
├── WorkOrder/                  # 📋 İş Emri Yönetimi
│   └── Server/                 # (560 dosya - en büyük backend)
├── Employee/                   # 👨‍💼 Çalışan Yönetimi
│   └── Server/                 # (211 dosya)
├── Announcement/               # 📢 Duyuru Sistemi
│   └── Server/                 # (145 dosya)
├── NotificationService/        # 🔔 Bildirim Servisi
│   └── Server/                 # (170 dosya)
├── SiteManagement/             # 🏘️ Site Yönetimi
│   └── Server/                 # (246 dosya)
├── Minio/                      # 📁 Dosya Depolama
│   └── Server/                 # (61 dosya)
├── Warehouse/                  # 🏭 Depo Yönetimi
│   └── Server/                 # (162 dosya)
├── wintegration/               # 🔗 Entegrasyon Servisi
│   └── Server/                 # (265 dosya)
├── TestAutomation/             # 🧪 Test Otomasyonu
│   ├── WindeskFMOtomasyon/     # UI testleri (984 dosya)
│   ├── WindeskMobilOtomasyon/  # Mobil testler
│   └── WindeskRestAssured/     # API testleri
├── src/                        # Ortak kaynak dosyaları
├── package.json                # Root paket yönetimi
├── gulpfile.mjs                # Vault env sync aracı
├── generate-migration.js       # Universal migration generator
├── encode.sh                   # Kod obfuscation & publish
├── update.ts                   # Toplu veri güncelleme scripti
├── cypress.config.js           # Cypress yapılandırma
├── README.md                   # Proje açıklaması
├── README-migrations.md        # Migration dokümantasyonu
└── LICENSE                     # Apache 2.0
```

---

## Ortam Yönetimi

### Desteklenen Ortamlar
| Ortam | Açıklama |
|-------|----------|
| `ifm` | Ana geliştirme ortamı |
| `ifm_test_db` | Test veritabanı ortamı |
| `ifm_client_dev` | Client geliştirme ortamı |
| `joint` | Birleşik ortam |
| `production` | Üretim ortamı |
| `signumdemo` | Demo ortamı |

### Konfigürasyon Değişkenleri (env.txt)
```
DATABASE_LINK          # MongoDB bağlantı URL'i
DB_USER / DB_PASS      # Veritabanı kimlik bilgileri
FACILITY_DB_NAME       # Tesis veritabanı adı
CLASSIFICATION_DB_NAME # Sınıflandırma veritabanı adı
KEYCLOAK_URL/REALM     # Keycloak sunucu bilgileri
KEYCLOAK_CLIENT_ID     # Keycloak istemci kimliği
KAFKA_BROKER           # Kafka broker adresi
CACHE_HOST/PORT        # Redis bağlantısı
NEO4J_HOST/PORT        # Neo4j bağlantısı
MINIO_URL              # MinIO object storage URL
SENTRY_DSN             # Sentry hata izleme
FEATURE_FLAG_URL       # Feature flag servisi
```

---

## Modül Detayları

### Özel NPM Paketleri (Signumtte)
| Paket | Açıklama |
|-------|----------|
| `@signumtte/ifmcommon` | Ortak NestJS utility'leri (interceptor, filter, kafka) |
| `@signumtte/sgnm-neo4j` | Neo4j bağlantı ve ORM modülü |
| `@signumtte/flag-sdk` | Feature flag SDK |
| `@signumtte/backend-sdk` | Backend ortak araçlar |
| `@signumtte/feature-flag-react-sdk` | Frontend feature flag SDK |
| `@windesk/windeskui` | WindeskFM UI bileşen kütüphanesi |
| `sgnm-neo4j-excel` | Neo4j-Excel entegrasyonu |
| `sgnm-neo4j-graphql` | Neo4j-GraphQL entegrasyonu |
| `sgnm-graphql-ogm` | GraphQL Object Graph Mapper |

### kiramenKatibin (Audit Trail)
- Facility, WorkOrder ve wintegration servislerinde mevcut
- Tüm CRUD operasyonlarının geçmişini saklar
- 16 dosyalık kapsamlı modül yapısı
- "Kiramen Katibin" (İslami terminolojiden) = "Yazıcı melekler" → İşlem kaydedici

---

## Sonuç ve Değerlendirme

### Projenin Güçlü Yanları

1. **Kapsamlı Tesis Yönetimi**: Bina, varlık, iş emri, bakım, depo, SLA, HelpDesk, finans gibi tüm FM süreçlerini kapsar.
2. **Modern Teknoloji Stack'i**: NestJS, React 18, Vite, GraphQL, Neo4j gibi güncel teknolojiler kullanılmıştır.
3. **Mikroservis Mimarisi**: Her iş alanı bağımsız ölçeklenebilir.
4. **Graph Database Tercihsi**: Tesis hiyerarşileri için Neo4j graph DB'nin kullanılması mimari açıdan doğru bir tercih.
5. **Kapsamlı Entegrasyonlar**: SAP, Siemens BMS, Keycloak, Novu, Superset, LimeSurvey, AI/LLM gibi geniş bir entegrasyon ağı.
6. **Feature Flag Sistemi**: Kontrollü özellik dağıtımı.
7. **Migration Sistemi**: Merkezi ve yönetilebilir veritabanı migration altyapısı.
8. **Test Otomasyonu**: UI, API ve mobil testler dahil kapsamlı test altyapısı.
9. **Kod Koruma**: JavaScript obfuscation ile kaynak kod güvenliği.
10. **Secret Management**: HashiCorp Vault ile güvenli yapılandırma yönetimi.
11. **AI Entegrasyonu**: OpenAI ve LangChain ile yapay zeka destekli özellikler.

### Potansiyel İyileştirme Alanları

1. **Node.js Sürümü**: Backend Dockerfile'da hala Node 16 kullanılmaktadır (EOL). Node 18+ veya 20'ye güncellenmeli.
2. **NestJS Sürümü**: v9.x kullanılıyor, v10/v11'e güncellenebilir.
3. **CORS Yapılandırması**: Tüm origin'lere açık (`*`). Production'da kısıtlanmalıdır.
4. **Dual State Management**: Redux Toolkit + Zustand birlikte kullanılıyor. Tek bir çözüme standardize edilebilir.
5. **README.md**: Root README neredeyse boş. Kapsamlı dokümantasyon eklenmeli.
6. **Monorepo Araçları**: NX ya da Turborepo gibi bir monorepo yönetim aracı entegrasyonu faydalı olabilir.
7. **TypeScript Sürümü**: v4.x kullanılıyor, v5.x'e güncellenebilir.
8. **PrimeReact + MUI**: İki farklı UI framework birlikte kullanılıyor. Tutarlılık açısından tek bir framework tercih edilebilir.

### Boyut ve Karmaşıklık

| Metrik | Değer |
|--------|-------|
| Toplam mikroservis sayısı | 11 (backend + frontend) |
| Backend servis sayısı | 10 |
| Frontend sayfa sayısı | 115+ |
| En büyük backend (dosya sayısı) | WorkOrder Server (560 dosya) |
| En büyük frontend | Facility Client (2900+ dosya) |
| Toplam migration modülü | 10 servis × avg. 15 = ~150 migration dosyası |
| Test otomasyon dosyaları | 1049+ |
| Desteklenen ortam sayısı | 6 |
| NPM custom paket sayısı | 8+ |
| Entegre harici sistem | 8+ (SAP, Siemens, Keycloak, Superset, Novu, MinIO, LimeSurvey, AI) |

---

> **Not:** Bu rapor, projenin kaynak kodu incelenerek oluşturulmuştur. Çalışma zamanı davranışları, performans metrikleri ve kullanıcı deneyimi gibi konular ayrı bir inceleme gerektirir.
