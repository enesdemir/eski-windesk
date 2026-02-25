# 🏗️ WindeskFM → .NET Core 8 Monolit Dönüşüm Planı

**Tarih:** 2026-02-18  
**Kaynak:** WindeskFM (Node.js/NestJS Mikroservis)  
**Hedef:** .NET Core 8 Monolit + React SPA  

---

## 📋 İçindekiler

1. [Mimari Kararlar](#1-mimari-kararlar)
2. [Teknoloji Stack](#2-teknoloji-stack)
3. [Proje Yapısı (Solution)](#3-proje-yapısı)
4. [Veritabanı Tasarımı](#4-veritabanı-tasarımı)
5. [Modül Planı](#5-modül-planı)
6. [Frontend Planı](#6-frontend-planı)
7. [Fazlı Uygulama Yol Haritası](#7-fazlı-uygulama-yol-haritası)
8. [Cross-Cutting Concerns](#8-cross-cutting-concerns)
9. [Entegrasyon Planı](#9-entegrasyon-planı)
10. [DevOps & Deployment](#10-devops--deployment)

---

## 1. Mimari Kararlar

### Neden Monolit?

| Konu | Mikroservis (Mevcut) | Monolit (Hedef) |
|------|---------------------|-----------------|
| Deployment karmaşıklığı | ❌ 11 ayrı servis deploy | ✅ Tek artifact |
| Veri tutarlılığı | ❌ Eventual consistency | ✅ Transaction ile garanti + Kafka async |
| Geliştirme hızı | ❌ Servisler arası koordinasyon | ✅ Tek codebase |
| Debug/Test | ❌ Distributed tracing gerekli | ✅ Kolay debug |
| Altyapı maliyeti | ❌ Çoklu DB instance | ✅ Tek DB, Kafka korunuyor |
| Ölçekleme | ✅ Servis bazlı ölçekleme | ⚠️ Vertical scaling + Kafka async |

### Mimari Stil: **Modüler Monolit (Vertical Slice)**

```
┌─────────────────────────────────────────────────────┐
│                    React SPA (Vite)                  │
│            REST API ile iletişim (Axios)             │
└────────────────────────┬────────────────────────────┘
                         │ HTTP/JSON
┌────────────────────────┴────────────────────────────┐
│              ASP.NET Core 8 Web API                  │
│  ┌──────────────────────────────────────────────┐   │
│  │           API Controllers / Endpoints         │   │
│  └──────────────────────┬───────────────────────┘   │
│  ┌──────────────────────┴───────────────────────┐   │
│  │     Application Services (Business Logic)     │   │
│  │   ┌─────────┬──────────┬──────────┬────────┐ │   │
│  │   │Facility │WorkOrder │  Asset   │ Users  │ │   │
│  │   │ Module  │ Module   │ Module   │ Module │ │   │
│  │   ├─────────┼──────────┼──────────┼────────┤ │   │
│  │   │Employee │Warehouse │Notific.  │  Site  │ │   │
│  │   │ Module  │ Module   │ Module   │ Module │ │   │
│  │   ├─────────┼──────────┼──────────┼────────┤ │   │
│  │   │Announce │  Minio   │Integr.   │        │ │   │
│  │   │ Module  │ Module   │ Module   │        │ │   │
│  │   └─────────┴──────────┴──────────┴────────┘ │   │
│  └──────────────────────┬───────────────────────┘   │
│  ┌──────────────────────┴───────────────────────┐   │
│  │          Domain Layer (Entities/Services)     │   │
│  └──────────────────────┬───────────────────────┘   │
│  ┌──────────────────────┴───────────────────────┐   │
│  │  Infrastructure (EF Core, Redis, MinIO, Kafka) │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          │              │              │
┌─────────┴─────┐ ┌──────┴──────┐ ┌────┴────┐
│ PostgreSQL 16 │ │ Apache      │ │  Redis  │
│ (Ana DB)      │ │ Kafka       │ │ (Cache) │
└───────────────┘ │ (Event Bus) │ └─────────┘
                  └─────────────┘
```

### Temel Mimari Prensipler

1. **Modüler Monolit**: Her iş alanı kendi klasöründe, kendi entity/service/controller'ı ile
2. **Clean Architecture Esinlenmesi**: Domain → Application → Infrastructure → API katmanları
3. **CQRS Light**: Karmaşık sorguları handler ile, basit CRUD direkt service ile
4. **Neo4j → PostgreSQL**: Graph ilişkiler, **closure table** veya **ltree** extension ile modellenir
5. **GraphQL → REST API**: Daha basit ve standart. Gerekirse kısmı GraphQL (HotChocolate) sonra eklenir
6. **Dynamic Column Selection**: Frontend DataTable görünür kolonları API'ye bildirir, backend sadece istenen alanları DB'den çeker (GraphQL field selection avantajı korunur)
7. **MediatR (In-Process)**: CQRS command/query handling, domain events (senkron)
8. **Kafka (Async Messaging)**: Modüller arası asenkron iletişim, dış sistem entegrasyonları, bildirim kuyruğu, event streaming

---

## 2. Teknoloji Stack

### Backend

| Teknoloji | Amaç |
|-----------|------|
| **.NET 8** | Runtime & Framework |
| **ASP.NET Core 8 Web API** | HTTP API katmanı |
| **Entity Framework Core 8** | ORM (PostgreSQL provider) |
| **PostgreSQL 16** | Ana veritabanı (Neo4j + MongoDB yerine) |
| **Redis (StackExchange.Redis)** | Cache |
| **Apache Kafka (Confluent.Kafka)** | Asenkron mesajlaşma, event streaming, dış entegrasyon |
| **MediatR** | In-process CQRS command/query, senkron domain events |
| **FluentValidation** | Request validasyon |
| **AutoMapper / Mapster** | DTO ↔ Entity mapping |
| **Serilog** | Structured logging (Seq/Loki sink) |
| **Hangfire** | Background jobs & scheduled tasks (Bull yerine) |
| **MailKit** | E-posta gönderimi |
| **MinIO SDK (.NET)** | Object storage |
| **Keycloak (OpenID Connect)** | Kimlik doğrulama |
| **Swashbuckle** | Swagger/OpenAPI |
| **SignalR** | WebSocket gerçek zamanlı bildirimler |
| **ClosedXML** | Excel import/export (ExcelJS yerine) |
| **QuestPDF** | PDF oluşturma |
| **HealthChecks** | Sağlık kontrolleri |

### Frontend

| Teknoloji | Amaç |
|-----------|------|
| **React 18** | UI framework |
| **Vite 5** | Build tool |
| **TypeScript 5** | Programlama dili |
| **Ant Design (antd) 5** | UI component library (PrimeReact + MUI yerine tek kütüphane) |
| **Zustand** | State yönetimi (Redux kaldırılıyor) |
| **React Query (TanStack Query)** | Server state, cache, data fetching |
| **React Router v6** | Routing |
| **React Hook Form + Zod** | Form yönetimi + validasyon |
| **Axios** | HTTP client |
| **i18next** | Çoklu dil desteği |
| **Recharts** | Grafik (Chart.js yerine — React-native) |
| **Day.js** | Tarih işlemleri |
| **Keycloak JS** | Auth istemcisi |

### Kaldırılan Teknolojiler

| Kaldırılan | Sebep | Yerine |
|------------|-------|--------|
| Neo4j | Karmaşık, pahalı lisans | PostgreSQL + ltree/closure table |
| MongoDB | Ek DB yönetimi gereksiz | PostgreSQL JSONB kolonlar |
| KafkaJS (Node) | Node.js spesifik | Confluent.Kafka (.NET) — **Kafka korunuyor** |
| GraphQL | Karmaşıklık, over-fetching kontrolü zor | REST API + TanStack Query |
| Bull Queue | Node.js spesifik | Hangfire + Kafka consumer |
| PrimeReact + MUI | İki UI kit karmaşası | Ant Design 5 (tek kit) |
| Redux Toolkit | Gereksiz boilerplate | Zustand + React Query |
| LimeSurvey | Basit evet/hayır anketler yeterli | Kendi basit anket modülü |
| Novu | Basitleştirme | Kendi bildirim sistemi (SignalR + MailKit) |
| Superset | Başlangıçta gereksiz | Kendi dashboard (Recharts) |

### MediatR vs Kafka — Kullanım Ayrımı

| Senaryo | MediatR (In-Process) | Kafka (Async) |
|---------|---------------------|---------------|
| CRUD Command/Query | ✅ | ❌ |
| Form validasyon | ✅ | ❌ |
| Senkron domain event (aynı transaction) | ✅ | ❌ |
| İş emri oluşturuldu → Bildirim gönder | ❌ | ✅ |
| Bakım tamamlandı → SLA güncelle | ❌ | ✅ |
| SAP senkronizasyonu | ❌ | ✅ |
| Siemens BMS alarm → İş emri oluştur | ❌ | ✅ |
| Toplu veri import/export | ❌ | ✅ |
| Audit log yazımı (async) | ❌ | ✅ |
| Email/SMS kuyruğu | ❌ | ✅ |
| Stok alarm tetikleme | ❌ | ✅ |

---

## 3. Proje Yapısı

```
WindeskFM/
├── WindeskFM.sln
│
├── src/
│   ├── WindeskFM.Domain/                    # 🟢 Domain Katmanı
│   │   ├── Common/
│   │   │   ├── BaseEntity.cs               # Id, CreatedAt, UpdatedAt, IsDeleted, CreatedBy
│   │   │   ├── AuditableEntity.cs           # Audit trail desteği
│   │   │   ├── ISoftDeletable.cs
│   │   │   ├── IMultiTenant.cs              # TenantId (Realm karşılığı)
│   │   │   └── TreeNode.cs                  # Hiyerarşik yapı base class
│   │   ├── Facility/
│   │   │   ├── Entities/
│   │   │   │   ├── Building.cs
│   │   │   │   ├── Block.cs
│   │   │   │   ├── Floor.cs
│   │   │   │   ├── Space.cs
│   │   │   │   ├── Zone.cs
│   │   │   │   ├── JointSpace.cs
│   │   │   │   ├── FacilityStructure.cs     # Hiyerarşi ana entity
│   │   │   │   ├── FacilityType.cs
│   │   │   │   ├── Contact.cs
│   │   │   │   ├── Organization.cs
│   │   │   │   ├── Document.cs
│   │   │   │   └── FloorPlan.cs
│   │   │   ├── Enums/
│   │   │   │   ├── FacilityStatus.cs
│   │   │   │   ├── NodeType.cs
│   │   │   │   └── SpaceUsageType.cs
│   │   │   └── Events/
│   │   │       ├── FacilityCreatedEvent.cs
│   │   │       └── StructureChangedEvent.cs
│   │   ├── Asset/
│   │   │   ├── Entities/
│   │   │   │   ├── Component.cs
│   │   │   │   ├── SystemEntity.cs
│   │   │   │   ├── Spare.cs
│   │   │   │   ├── Resource.cs
│   │   │   │   └── AssetType.cs
│   │   │   └── Enums/
│   │   ├── WorkOrder/
│   │   │   ├── Entities/
│   │   │   │   ├── WorkSpace.cs             # İş çalışma alanı
│   │   │   │   ├── TaskEntity.cs            # İş emri görevi
│   │   │   │   ├── WorkFlow.cs              # İş akışı tanımı
│   │   │   │   ├── WorkFlowState.cs         # Akış durumu
│   │   │   │   ├── CheckList.cs
│   │   │   │   ├── CheckItem.cs
│   │   │   │   ├── CheckItemValue.cs
│   │   │   │   ├── Maintenance.cs           # Bakım planı
│   │   │   │   ├── MaintenanceSchedule.cs
│   │   │   │   ├── Sla.cs
│   │   │   │   ├── SlaCalendar.cs
│   │   │   │   ├── Call.cs                  # Çağrı merkezi kaydı
│   │   │   │   ├── AppointmentTask.cs
│   │   │   │   ├── TaskType.cs
│   │   │   │   └── Regulation.cs
│   │   │   ├── Enums/
│   │   │   │   ├── TaskStatus.cs
│   │   │   │   ├── CallChannel.cs
│   │   │   │   ├── CallStatus.cs
│   │   │   │   └── CallDirection.cs
│   │   │   └── Events/
│   │   ├── Users/
│   │   │   ├── Entities/
│   │   │   │   ├── AppUser.cs
│   │   │   │   ├── Role.cs
│   │   │   │   ├── UserInventory.cs
│   │   │   │   └── UserOrganization.cs
│   │   │   └── Enums/
│   │   ├── Employee/
│   │   │   ├── Entities/
│   │   │   │   ├── Employee.cs
│   │   │   │   ├── JobApplication.cs
│   │   │   │   └── Company.cs
│   │   │   └── Enums/
│   │   ├── Warehouse/
│   │   │   ├── Entities/
│   │   │   │   ├── Warehouse.cs
│   │   │   │   ├── WarehouseItem.cs
│   │   │   │   ├── StockMovement.cs
│   │   │   │   └── AlarmSetting.cs
│   │   │   └── Enums/
│   │   ├── Notification/
│   │   │   ├── Entities/
│   │   │   │   ├── Notification.cs
│   │   │   │   ├── EmailTemplate.cs
│   │   │   │   ├── SmsTemplate.cs
│   │   │   │   └── NotificationPreference.cs
│   │   │   └── Enums/
│   │   ├── Announcement/
│   │   │   └── Entities/
│   │   │       └── Announcement.cs
│   │   ├── SiteManagement/
│   │   │   ├── Entities/
│   │   │   │   ├── Site.cs
│   │   │   │   ├── Budget.cs
│   │   │   │   ├── BudgetItem.cs
│   │   │   │   ├── Expense.cs
│   │   │   │   ├── Debt.cs
│   │   │   │   ├── Period.cs
│   │   │   │   └── SimpleSurvey.cs          # Basit anket (evet/hayır)
│   │   │   └── Enums/
│   │   ├── Classification/
│   │   │   └── Entities/
│   │   │       ├── ClassificationTree.cs    # Sınıflandırma ağacı
│   │   │       └── ClassificationNode.cs
│   │   └── AuditLog/
│   │       └── Entities/
│   │           └── AuditLogEntry.cs         # kiramenKatibin karşılığı
│   │
│   ├── WindeskFM.Application/              # 🟡 Application Katmanı
│   │   ├── Common/
│   │   │   ├── Interfaces/
│   │   │   │   ├── IApplicationDbContext.cs
│   │   │   │   ├── ICurrentUser.cs
│   │   │   │   ├── IFileStorage.cs
│   │   │   │   ├── IEmailSender.cs
│   │   │   │   ├── ISmsSender.cs
│   │   │   │   └── IExcelService.cs
│   │   │   ├── Behaviors/
│   │   │   │   ├── ValidationBehavior.cs     # MediatR pipeline
│   │   │   │   ├── LoggingBehavior.cs
│   │   │   │   ├── AuditBehavior.cs
│   │   │   │   └── TenantBehavior.cs
│   │   │   ├── Models/
│   │   │   │   ├── PaginatedList.cs
│   │   │   │   ├── Result.cs
│   │   │   │   ├── TreeNodeDto.cs
│   │   │   │   ├── FieldSelection.cs          # Dinamik kolon seçimi modeli
│   │   │   │   └── ListQueryParams.cs         # fields, sort, filter, page, pageSize
│   │   │   ├── Projection/
│   │   │   │   ├── IDynamicProjection.cs      # Dinamik projection interface
│   │   │   │   ├── DynamicProjectionService.cs # EF Core Select() builder
│   │   │   │   └── FieldRegistry.cs           # Entity başına izin verilen alan listesi
│   │   │   └── Mappings/
│   │   │       └── MappingProfile.cs
│   │   ├── Facility/
│   │   │   ├── DTOs/
│   │   │   ├── Commands/
│   │   │   │   ├── CreateBuilding/
│   │   │   │   ├── UpdateBuilding/
│   │   │   │   ├── CreateSpace/
│   │   │   │   └── ...
│   │   │   ├── Queries/
│   │   │   │   ├── GetFacilityStructureTree/
│   │   │   │   ├── GetBuildingById/
│   │   │   │   └── ...
│   │   │   ├── Services/
│   │   │   │   ├── FacilityService.cs
│   │   │   │   └── StructureTreeService.cs
│   │   │   └── Validators/
│   │   ├── WorkOrder/
│   │   │   ├── DTOs/
│   │   │   ├── Commands/
│   │   │   ├── Queries/
│   │   │   ├── Services/
│   │   │   │   ├── TaskService.cs
│   │   │   │   ├── WorkflowEngine.cs
│   │   │   │   ├── SlaCalculator.cs
│   │   │   │   ├── MaintenanceScheduler.cs
│   │   │   │   └── CheckListService.cs
│   │   │   └── Validators/
│   │   ├── Asset/
│   │   ├── Users/
│   │   ├── Employee/
│   │   ├── Warehouse/
│   │   ├── Notification/
│   │   ├── Announcement/
│   │   ├── SiteManagement/
│   │   └── Classification/
│   │
│   ├── WindeskFM.Infrastructure/           # 🔴 Infrastructure Katmanı
│   │   ├── Persistence/
│   │   │   ├── ApplicationDbContext.cs
│   │   │   ├── Configurations/             # EF Core Fluent API
│   │   │   │   ├── Facility/
│   │   │   │   │   ├── BuildingConfiguration.cs
│   │   │   │   │   ├── SpaceConfiguration.cs
│   │   │   │   │   └── ...
│   │   │   │   ├── WorkOrder/
│   │   │   │   ├── Asset/
│   │   │   │   └── ...
│   │   │   ├── Migrations/                 # EF Core auto migrations
│   │   │   ├── Interceptors/
│   │   │   │   ├── AuditableEntityInterceptor.cs
│   │   │   │   ├── SoftDeleteInterceptor.cs
│   │   │   │   └── TenantInterceptor.cs
│   │   │   └── Seed/
│   │   │       ├── ClassificationSeeder.cs
│   │   │       └── DefaultRolesSeeder.cs
│   │   ├── Services/
│   │   │   ├── MinioFileStorage.cs
│   │   │   ├── EmailSender.cs
│   │   │   ├── SmsSender.cs
│   │   │   ├── ExcelService.cs
│   │   │   ├── PdfService.cs
│   │   │   └── CurrentUserService.cs
│   │   ├── Kafka/
│   │   │   ├── KafkaProducer.cs              # Generic event publisher
│   │   │   ├── KafkaConsumerHostedService.cs  # Background consumer
│   │   │   ├── Consumers/
│   │   │   │   ├── NotificationConsumer.cs    # Bildirim kuyruğu
│   │   │   │   ├── AuditLogConsumer.cs        # Async audit yazımı
│   │   │   │   ├── SapSyncConsumer.cs         # SAP senkronizasyonu
│   │   │   │   ├── SiemensAlarmConsumer.cs    # BMS alarm dinleyici
│   │   │   │   ├── SlaEventConsumer.cs        # SLA event işleme
│   │   │   │   └── StockAlarmConsumer.cs      # Stok alarm kontrolü
│   │   │   ├── Events/
│   │   │   │   ├── TaskCreatedEvent.cs
│   │   │   │   ├── TaskStatusChangedEvent.cs
│   │   │   │   ├── MaintenanceCompletedEvent.cs
│   │   │   │   ├── StockLevelChangedEvent.cs
│   │   │   │   ├── SapSyncRequestEvent.cs
│   │   │   │   └── SendNotificationEvent.cs
│   │   │   └── Configuration/
│   │   │       └── KafkaOptions.cs            # Topic, group ID, broker config
│   │   ├── BackgroundJobs/
│   │   │   ├── MaintenanceScheduleJob.cs
│   │   │   ├── SlaCheckJob.cs
│   │   │   └── NotificationCleanupJob.cs
│   │   ├── Caching/
│   │   │   └── RedisCacheService.cs
│   │   ├── Identity/
│   │   │   └── KeycloakAuthService.cs
│   │   └── Integration/
│   │       ├── SapIntegrationService.cs
│   │       └── SiemensIntegrationService.cs
│   │
│   └── WindeskFM.API/                      # 🔵 API Katmanı (Startup)
│       ├── Controllers/
│       │   ├── Facility/
│       │   │   ├── BuildingsController.cs
│       │   │   ├── SpacesController.cs
│       │   │   ├── FloorsController.cs
│       │   │   ├── StructureTreeController.cs
│       │   │   ├── ContactsController.cs
│       │   │   └── ZonesController.cs
│       │   ├── WorkOrder/
│       │   │   ├── TasksController.cs
│       │   │   ├── WorkSpacesController.cs
│       │   │   ├── CheckListsController.cs
│       │   │   ├── SlaController.cs
│       │   │   ├── MaintenanceController.cs
│       │   │   └── CallCenterController.cs
│       │   ├── Asset/
│       │   │   ├── ComponentsController.cs
│       │   │   ├── SystemsController.cs
│       │   │   ├── SparesController.cs
│       │   │   └── ResourcesController.cs
│       │   ├── Users/
│       │   │   ├── UsersController.cs
│       │   │   ├── RolesController.cs
│       │   │   └── InventoryController.cs
│       │   ├── Employee/
│       │   │   ├── EmployeesController.cs
│       │   │   └── JobApplicationsController.cs
│       │   ├── Warehouse/
│       │   │   └── WarehouseController.cs
│       │   ├── Notification/
│       │   │   └── NotificationsController.cs
│       │   ├── Announcement/
│       │   │   └── AnnouncementsController.cs
│       │   ├── SiteManagement/
│       │   │   ├── SitesController.cs
│       │   │   ├── BudgetsController.cs
│       │   │   └── SurveysController.cs
│       │   ├── Classification/
│       │   │   └── ClassificationsController.cs
│       │   ├── Files/
│       │   │   └── FilesController.cs
│       │   ├── Integration/
│       │   │   ├── SapController.cs
│       │   │   └── SiemensController.cs
│       │   └── Common/
│       │       └── HealthController.cs
│       ├── Hubs/
│       │   └── NotificationHub.cs           # SignalR
│       ├── Filters/
│       │   ├── GlobalExceptionFilter.cs
│       │   └── TenantFilter.cs
│       ├── Middleware/
│       │   ├── TenantMiddleware.cs
│       │   ├── RequestLoggingMiddleware.cs
│       │   └── CorrelationIdMiddleware.cs
│       ├── Program.cs
│       ├── appsettings.json
│       └── appsettings.Development.json
│
├── client/                                  # React Frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/                             # API client layer
│       │   ├── client.ts                    # Axios instance
│       │   ├── facility.api.ts
│       │   ├── workorder.api.ts
│       │   ├── asset.api.ts
│       │   ├── users.api.ts
│       │   └── ...
│       ├── hooks/                           # React Query hooks
│       │   ├── facility/
│       │   │   ├── useBuildings.ts
│       │   │   ├── useSpaces.ts
│       │   │   └── useStructureTree.ts
│       │   ├── workorder/
│       │   └── ...
│       ├── stores/                          # Zustand stores
│       │   ├── authStore.ts
│       │   ├── uiStore.ts
│       │   └── filterStore.ts
│       ├── pages/                           # Sayfa bileşenleri
│       │   ├── facility/
│       │   ├── workorder/
│       │   ├── asset/
│       │   ├── users/
│       │   ├── employee/
│       │   ├── warehouse/
│       │   ├── helpdesk/
│       │   ├── sla/
│       │   ├── maintenance/
│       │   ├── site/
│       │   ├── reports/
│       │   ├── settings/
│       │   └── dashboard/
│       ├── components/                      # Paylaşılan bileşenler
│       │   ├── layout/
│       │   │   ├── AppLayout.tsx
│       │   │   ├── Sidebar.tsx
│       │   │   ├── Header.tsx
│       │   │   └── Breadcrumb.tsx
│       │   ├── common/
│       │   │   ├── DataTable/
│       │   │   │   ├── DataTable.tsx            # Ana tablo bileşeni
│       │   │   │   ├── ColumnSelector.tsx       # Kolon görünürlük yönetimi
│       │   │   │   ├── useDataTable.ts          # Tablo state + API hook
│       │   │   │   └── types.ts                 # Column definition, config types
│       │   │   ├── TreeView.tsx
│       │   │   ├── FileUpload.tsx
│       │   │   ├── ConfirmDialog.tsx
│       │   │   └── SearchInput.tsx
│       │   └── widgets/
│       │       ├── StatCard.tsx
│       │       └── ChartWidget.tsx
│       ├── types/                           # TypeScript types
│       ├── utils/                           # Yardımcı fonksiyonlar
│       ├── i18n/                            # Dil dosyaları
│       │   ├── tr.json
│       │   └── en.json
│       └── theme/                           # Ant Design tema
│           └── themeConfig.ts
│
├── tests/
│   ├── WindeskFM.UnitTests/
│   ├── WindeskFM.IntegrationTests/
│   └── WindeskFM.E2E/                       # Playwright
│
├── docker-compose.yml
├── Dockerfile
└── README.md
```

---

## 4. Veritabanı Tasarımı

### Neo4j → PostgreSQL Dönüşüm Stratejisi

Mevcut projede Neo4j'deki graph ilişkiler (özellikle tesis hiyerarşisi) PostgreSQL'de **Closure Table** + **Adjacency List** pattern ile modellenecek.

#### Hiyerarşi Tablosu (Facility Structure)

```sql
-- Ana yapı tablosu (Adjacency List)
CREATE TABLE facility_structures (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    parent_id BIGINT REFERENCES facility_structures(id),
    name VARCHAR(500) NOT NULL,
    node_type VARCHAR(50) NOT NULL,  -- 'BUILDING', 'BLOCK', 'FLOOR', 'SPACE', 'ZONE'
    code VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    created_by VARCHAR(200),
    -- ltree path for fast hierarchical queries
    path LTREE,
    -- Depth level
    depth INT DEFAULT 0
);

CREATE INDEX idx_facility_structures_path ON facility_structures USING GIST (path);
CREATE INDEX idx_facility_structures_tenant ON facility_structures (tenant_id);
CREATE INDEX idx_facility_structures_parent ON facility_structures (parent_id);
CREATE INDEX idx_facility_structures_type ON facility_structures (node_type);

-- Closure Table (ancestor-descendant ilişkileri için)
CREATE TABLE facility_structure_closure (
    ancestor_id BIGINT REFERENCES facility_structures(id),
    descendant_id BIGINT REFERENCES facility_structures(id),
    depth INT NOT NULL,
    PRIMARY KEY (ancestor_id, descendant_id)
);
```

#### Bina Detay Tablosu

```sql
CREATE TABLE buildings (
    id BIGINT PRIMARY KEY REFERENCES facility_structures(id),
    address TEXT,
    area_measurement DECIMAL(12,2),
    contractor VARCHAR(300),
    operator VARCHAR(300),
    owner VARCHAR(300),
    phase VARCHAR(100),
    project_name VARCHAR(500),
    site_name VARCHAR(500),
    status VARCHAR(50),
    -- SAP entegrasyon alanları
    external_identifier VARCHAR(200),
    external_system VARCHAR(100),
    sap_business_entity VARCHAR(50),
    sap_building_code VARCHAR(50)
);
```

#### Space (Mahal) Detay Tablosu

```sql
CREATE TABLE spaces (
    id BIGINT PRIMARY KEY REFERENCES facility_structures(id),
    space_function VARCHAR(200),
    area DECIMAL(12,2),
    usage_type VARCHAR(100),
    capacity INT,
    occupancy_status VARCHAR(50),
    -- SAP alanları
    sap_rental_object VARCHAR(50),
    sap_ident_key VARCHAR(100),
    -- Dinamik özellikler
    properties JSONB DEFAULT '{}'
);
```

#### İş Emri (WorkOrder) Tabloları

```sql
CREATE TABLE workspaces (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by VARCHAR(200)
);

CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    workspace_id BIGINT REFERENCES workspaces(id),
    task_type_id BIGINT,
    code VARCHAR(100) UNIQUE,
    name VARCHAR(500),
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    priority VARCHAR(20),
    -- İlişkiler
    assigned_to VARCHAR(200),
    requested_by VARCHAR(200),
    requested_space_from_id BIGINT REFERENCES facility_structures(id),
    requested_space_to_id BIGINT REFERENCES facility_structures(id),
    requested_component_id BIGINT,
    -- SLA
    sla_id BIGINT,
    sla_due_date TIMESTAMPTZ,
    sla_response_due TIMESTAMPTZ,
    -- Tarihler
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    canceled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    created_by VARCHAR(200),
    is_deleted BOOLEAN DEFAULT FALSE,
    -- Ek veriler (flexible)
    metadata JSONB DEFAULT '{}'
);

CREATE TABLE calls (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    task_id BIGINT REFERENCES tasks(id),
    code VARCHAR(100),
    channel VARCHAR(50),          -- PHONE, WEB, EMAIL, MOBILE, ALARM
    direction VARCHAR(20),        -- INBOUND, OUTBOUND
    status VARCHAR(30) DEFAULT 'OPEN',
    contact_number VARCHAR(50),
    description TEXT,
    result_code VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by VARCHAR(200)
);

CREATE TABLE check_lists (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    description TEXT,
    check_list_type VARCHAR(50),
    estimated_time VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE check_items (
    id BIGSERIAL PRIMARY KEY,
    check_list_id BIGINT REFERENCES check_lists(id),
    name VARCHAR(500) NOT NULL,
    description TEXT,
    input_type VARCHAR(50),       -- TEXT, NUMBER, BOOLEAN, SELECT, PHOTO
    is_required BOOLEAN DEFAULT FALSE,
    photo_required BOOLEAN DEFAULT FALSE,
    document_required BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0
);

CREATE TABLE sla_definitions (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    response_time_minutes INT,
    resolution_time_minutes INT,
    priority VARCHAR(20),
    calendar_id BIGINT,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE maintenance_schedules (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500),
    cron_expression VARCHAR(200),
    next_run TIMESTAMPTZ,
    last_run TIMESTAMPTZ,
    component_id BIGINT,
    check_list_id BIGINT REFERENCES check_lists(id),
    assigned_to VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE
);
```

#### Varlık (Asset) Tabloları

```sql
CREATE TABLE components (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    tag_number VARCHAR(200),
    serial_number VARCHAR(200),
    model VARCHAR(200),
    manufacturer VARCHAR(200),
    installation_date DATE,
    warranty_expire_date DATE,
    status VARCHAR(50),
    system_id BIGINT,
    space_id BIGINT REFERENCES facility_structures(id),
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    properties JSONB DEFAULT '{}'
);

CREATE TABLE spares (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    part_number VARCHAR(200),
    category VARCHAR(200),
    measurement_unit VARCHAR(50),
    count DECIMAL(12,2) DEFAULT 0,
    supplier VARCHAR(300),
    warehouse_id BIGINT,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Kullanıcı & Çalışan Tabloları

```sql
CREATE TABLE app_users (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    keycloak_id VARCHAR(200) UNIQUE,
    username VARCHAR(200),
    email VARCHAR(300),
    first_name VARCHAR(200),
    last_name VARCHAR(200),
    phone VARCHAR(50),
    profile_image_url VARCHAR(1000),
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE employees (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    user_id BIGINT REFERENCES app_users(id),
    tckn VARCHAR(20),
    company_id BIGINT,
    department VARCHAR(200),
    title VARCHAR(200),
    hire_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Sınıflandırma (Classification) — Generic Tree

```sql
CREATE TABLE classification_trees (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    name VARCHAR(500) NOT NULL,
    language VARCHAR(10) DEFAULT 'tr',
    tree_type VARCHAR(100),       -- 'FACILITY_TYPE', 'DOC_TYPE', 'FLOOR_TYPE', 'ZONE_TYPE', etc.
    is_root BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE classification_nodes (
    id BIGSERIAL PRIMARY KEY,
    tree_id BIGINT REFERENCES classification_trees(id),
    parent_id BIGINT REFERENCES classification_nodes(id),
    name VARCHAR(500) NOT NULL,
    code VARCHAR(100),
    description TEXT,
    language VARCHAR(10) DEFAULT 'tr',
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    path LTREE
);
```

#### Audit Log (kiramenKatibin karşılığı)

```sql
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    tenant_id VARCHAR(100),
    entity_type VARCHAR(200) NOT NULL,
    entity_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,       -- CREATE, UPDATE, DELETE, STATUS_CHANGE
    user_id VARCHAR(200),
    user_name VARCHAR(300),
    old_values JSONB,
    new_values JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    ip_address VARCHAR(50),
    correlation_id VARCHAR(200)
);
```

---

## 5. Modül Planı

### 5.1 Modül Öncelik Sıralaması

| Faz | Modül | Öncelik | Tahmini Süre | Bağımlılık |
|-----|-------|---------|-------------|------------|
| 0 | Altyapı (Auth, DB, Common) | 🔴 Kritik | 2 hafta | - |
| 1 | Sınıflandırma (Classification) | 🔴 Kritik | 1 hafta | Faz 0 |
| 1 | Tesis Yapı (Facility Structure) | 🔴 Kritik | 3 hafta | Faz 0 |
| 1 | Kullanıcı Yönetimi (Users) | 🔴 Kritik | 2 hafta | Faz 0 |
| 2 | Varlık Yönetimi (Asset) | 🟡 Yüksek | 2 hafta | Faz 1 |
| 2 | İş Emri (WorkOrder - temel CRUD) | 🟡 Yüksek | 3 hafta | Faz 1 |
| 2 | Çalışan Yönetimi (Employee) | 🟡 Yüksek | 1.5 hafta | Faz 1 |
| 3 | İş Emri (Workflow + SLA) | 🟡 Yüksek | 3 hafta | Faz 2 |
| 3 | HelpDesk / Call Center | 🟡 Yüksek | 2 hafta | Faz 2 |
| 3 | Checklist Sistemi | 🟡 Yüksek | 1.5 hafta | Faz 2 |
| 4 | Depo Yönetimi (Warehouse) | 🟢 Normal | 1.5 hafta | Faz 2 |
| 4 | Bakım Planlama (Maintenance) | 🟢 Normal | 2 hafta | Faz 3 |
| 4 | Bildirim Sistemi (Notifications) | 🟢 Normal | 2 hafta | Faz 1 |
| 5 | Site Yönetimi (Bütçe, Borç) | 🟢 Normal | 2 hafta | Faz 1 |
| 5 | Duyuru Sistemi (Announcement) | 🔵 Düşük | 1 hafta | Faz 1 |
| 5 | Dosya Yönetimi (MinIO) | 🟢 Normal | 1 hafta | Faz 0 |
| 6 | Raporlama / Dashboard | 🟢 Normal | 2 hafta | Faz 4 |
| 6 | Basit Anket Sistemi | 🔵 Düşük | 0.5 hafta | Faz 1 |
| 6 | Admin Panel & Ayarlar | � Normal | 1 hafta | Faz 1 |
| 6 | Takvim & Zamanlama | � Düşük | 1 hafta | Faz 3 |
| | | | | |
| ⏳ | **--- İLK AŞAMA SONRASI (Post-MVP) ---** | | | |
| İA | SAP RE-FX Entegrasyonu | � Ertelenmiş | 3 hafta | Faz 4+ |
| İA | Siemens BMS Entegrasyonu | � Ertelenmiş | 2 hafta | Faz 4+ |

**İlk Aşama (MVP) Tahmini Süre:** ~33 hafta (tek geliştirici). Ekiple paralel çalışılırsa **~12-14 hafta**.

> ⚠️ **Not:** SAP ve Siemens entegrasyonları ilk aşamada yapılmayacak. Altyapı (Kafka consumers, event yapısı) hazır bırakılacak, entegrasyon servisleri MVP sonrası eklenecek.

---

## 6. Frontend Planı

### 6.1 Sayfa Gruplandırma (115 → ~60 sayfa)

Mevcut projedeki 115+ sayfa, birçok deprecated ve tekrarlanan sayfa içeriyor. Yeni projede konsolide edilecek:

| Grup | Sayfalar | Mevcut Sayfa Sayısı | Hedef |
|------|----------|-------------------|-------|
| **Tesis** | Yapı Ağacı, Bina Detay, Kat Planı, Bölge | 8 | 4 |
| **Varlık** | Bileşen, Sistem, Yedek Parça, Tür Tanımı | 7 | 4 |
| **İş Emri** | Liste, Detay, Oluşturma, Ağaç, Arama | 12 | 5 |
| **HelpDesk** | Teknik, Destek, Operasyon, Arama | 10 | 3 |
| **Bakım** | Planlama, Takvim, Performans, Arama | 6 | 3 |
| **SLA** | Tanım, Takvim, Dashboard, Ceza Parametreleri | 5 | 3 |
| **Kullanıcı** | Liste, Detay, Oturum, Son Kullanıcı | 4 | 3 |
| **Çalışan** | Liste, İK, İş Başvuru, Şirket | 5 | 3 |
| **Depo** | Depo, Operasyon, Stok, Malzeme | 8 | 4 |
| **Site** | Site Liste, Bütçe, Ziyaretçi, Home | 8 | 4 |
| **Tanımlar** | Sınıflandırma, Tipler, Servisler | 6 | 3 |
| **Bildirim** | Şablonlar, Duyuru | 3 | 2 |
| **Raporlar** | Dashboard, Analitik, Performans | 5 | 3 |
| **Admin** | Panel, Dil, Uygulama Bilgi | 4 | 2 |
| **Checklist** | Liste, Form Builder | 4 | 2 |
| **Login** | Giriş | 1 | 1 |
| **Diğer** | Takvim, Anket, DMN | 5 | 3 |
| | | **~101** | **~52** |

### 6.2 Frontend Mimari Kararlar

```
Mevcut                          →  Hedef
─────────────────────────────      ──────────────────────────
Apollo Client (GraphQL)         →  React Query + Axios (REST)
Redux Toolkit + Zustand         →  Zustand (sadece UI state)
                                   React Query (server state)
PrimeReact + MUI + WindeskUI    →  Ant Design 5 (tek kit)
Chart.js                        →  Recharts
React Hook Form + Yup + Zod    →  React Hook Form + Zod
```

---

## 7. Fazlı Uygulama Yol Haritası

### 🏁 Faz 0: Temel Altyapı (Hafta 1-2)

**Backend:**
- [ ] .NET 8 solution oluştur
- [ ] PostgreSQL + EF Core yapılandır
- [ ] BaseEntity, AuditableEntity, ISoftDeletable, IMultiTenant tanımla
- [ ] Global exception handling
- [ ] Keycloak OpenID Connect entegrasyonu
- [ ] Tenant middleware (realm → tenantId)
- [ ] Serilog yapılandır
- [ ] Redis cache yapılandır
- [ ] MinIO bağlantısı ve FileStorage servisi
- [ ] Swagger/OpenAPI yapılandır
- [ ] MediatR + FluentValidation pipeline
- [ ] **Dynamic Column Selection altyapısı (DynamicProjectionService + FieldRegistry)**
- [ ] **ListQueryParams modeli (fields, sort, filter, page, pageSize)**
- [ ] Audit interceptor (kiramenKatibin karşılığı)
- [ ] Health checks
- [ ] Docker Compose (PostgreSQL + Redis + MinIO + Keycloak)

**Frontend:**
- [ ] Vite + React 18 + TypeScript projesi oluştur
- [ ] Ant Design 5 tema yapılandır
- [ ] Keycloak JS entegrasyonu
- [ ] Axios interceptor (auth token, tenant header)
- [ ] React Query provider
- [ ] Zustand auth store
- [ ] AppLayout (Sidebar + Header + Content)
- [ ] **DataTable bileşeni (ColumnSelector + useDataTable hook)**
- [ ] **useDataTable: görünür kolonları API'ye `fields` parametresi olarak gönderme**
- [ ] i18next yapılandır (TR/EN)
- [ ] Routing yapısı

### 🏗️ Faz 1: Çekirdek Modüller (Hafta 3-6)

**Sınıflandırma:**
- [ ] ClassificationTree + ClassificationNode entity'leri
- [ ] CRUD API + ağaç görünümü
- [ ] Seed data (Facility Types, Doc Types, Floor Types, Zone Types, Status)

**Tesis Yapı:**
- [ ] FacilityStructure entity (ltree + closure table)
- [ ] Building, Block, Floor, Space, Zone entity'leri
- [ ] Hiyerarşi CRUD API'leri
- [ ] Yapı ağacı sorgulama (tüm alt ağaç, breadcrumb, seviye bazlı)
- [ ] Contact, Organization entity'leri
- [ ] Frontend: Yapı ağacı sayfası + TreeView bileşeni
- [ ] Frontend: Bina/Kat/Oda detay sayfaları

**Kullanıcı Yönetimi:**
- [ ] AppUser entity (Keycloak sync)
- [ ] Role entity + RBAC
- [ ] Kullanıcı CRUD
- [ ] Frontend: Kullanıcı listesi + detay

### ⚙️ Faz 2: İş Yönetimi Temelleri (Hafta 7-10)

**Varlık:**
- [ ] Component, System, Spare, Resource entity'leri
- [ ] AssetType tanımları
- [ ] Bileşen ↔ Mekan ilişkisi
- [ ] Frontend: Bileşen liste/detay/ekleme

**İş Emri (Temel):**
- [ ] WorkSpace, Task, TaskType entity'leri
- [ ] Task CRUD + durum yönetimi
- [ ] İş emri numaralama (sequence)
- [ ] Task ↔ Space, Component ilişkileri
- [ ] Frontend: İş emri listesi, oluşturma, detay

**Çalışan:**
- [ ] Employee, JobApplication, Company entity'leri
- [ ] Employee ↔ User ilişkisi
- [ ] Frontend: Çalışan listesi + detay

### 🔄 Faz 3: İş Akışı & SLA (Hafta 11-14)

**Workflow Engine:**
- [ ] WorkFlow, WorkFlowState entity'leri
- [ ] State machine implementasyonu
- [ ] Durum geçiş kuralları
- [ ] Atama ve onay mekanizması

**SLA:**
- [ ] SLA tanım CRUD
- [ ] SLA takvim (çalışma saatleri, tatiller)
- [ ] SLA hesaplama servisi
- [ ] SLA ihlali kontrolü (Hangfire job)

**HelpDesk:**
- [ ] Call entity + CRUD
- [ ] Çağrı ↔ İş emri bağlantısı
- [ ] Frontend: HelpDesk sayfaları

**Checklist:**
- [ ] CheckList, CheckItem, CheckItemValue entity'leri
- [ ] Checklist ↔ Task bağlantısı
- [ ] Frontend: Checklist form ve doldurma

### 📦 Faz 4: Destek Modüller (Hafta 15-18)

- [ ] Warehouse (depo, stok, alarm)
- [ ] Maintenance (bakım planlama, Hangfire cron)
- [ ] Notification (email + SMS + SignalR in-app)
- [ ] Site Management (site, bütçe, borç)
- [ ] Announcement (duyuru CRUD)
- [ ] File Management (dosya yükleme/indirme)
- [ ] Basit Anket (evet/hayır sorular — LimeSurvey yerine)

### 📊 Faz 5: Raporlama & Admin (Hafta 19-21)

- [ ] Dashboard sayfası (Recharts)
- [ ] Rapor API'leri (özet istatistikler)
- [ ] Excel export (ClosedXML)
- [ ] PDF export (QuestPDF)
- [ ] Admin Panel & Ayarlar
- [ ] Takvim & Zamanlama

### 🎨 Faz 6: Cilalama & MVP Teslim (Hafta 22-24)

- [ ] Performans optimizasyonu
- [ ] Frontend responsive düzenlemeler
- [ ] E2E testler (Playwright)
- [ ] Güvenlik denetimi
- [ ] Production deployment hazırlığı

### 🔮 Post-MVP: Dış Entegrasyonlar (İlk Aşama Sonrası)

> Bu entegrasyonlar MVP tesliminden sonra ayrı bir sprint olarak planlanacak.

- [ ] SAP RE-FX entegrasyonu (HTTP client, NTLM auth)
- [ ] Siemens Desigo CC entegrasyonu (BMS alarm → iş emri)
- [ ] SapSyncConsumer, SiemensAlarmConsumer Kafka consumer'ları aktifleştirme
- [ ] Entegrasyon dashboard'u (sync durumu izleme)

---

## 8. Cross-Cutting Concerns

### 8.1 Multi-Tenancy

```csharp
// Her entity'de TenantId
public interface IMultiTenant
{
    string TenantId { get; set; }
}

// Global query filter
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Tüm IMultiTenant entity'leri için otomatik filtre
    modelBuilder.Entity<Building>()
        .HasQueryFilter(b => b.TenantId == _currentTenant.TenantId && !b.IsDeleted);
}

// Middleware: Keycloak realm → TenantId
public class TenantMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        var realm = context.User.FindFirst("realm")?.Value;
        _tenantContext.SetTenant(realm);
        await _next(context);
    }
}
```

### 8.2 Audit Trail (kiramenKatibin)

```csharp
// EF Core SaveChanges interceptor ile otomatik
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(...)
    {
        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            // INSERT → AuditLog(CREATE)
            // UPDATE → AuditLog(UPDATE, oldValues, newValues)
            // DELETE → AuditLog(DELETE)
        }
    }
}
```

### 8.3 Soft Delete

```csharp
// Global query filter ile IsDeleted = true olanları otomatik filtrele
// Hard delete asla yapılmaz
modelBuilder.Entity<Building>().HasQueryFilter(b => !b.IsDeleted);
```

### 8.4 Caching Stratejisi

```
Redis Cache → Sınıflandırma ağaçları (nadir değişir)
Redis Cache → Kullanıcı rol/yetki bilgileri
In-Memory  → Statik konfigürasyon verileri
No Cache   → İş emirleri, görevler (sık değişir)
```

### 8.5 Dynamic Column Selection (Dinamik Kolon Seçimi)

> 📌 **Amaç:** Frontend DataTable'da görünür olan kolonları API'ye bildirmek ve backend'de sadece bu alanları DB'den çekmek. GraphQL'in en büyük avantajı olan "field-level selection" REST API'de korunur.

#### Akış Diyagramı

```
┌──────────────────────────────────────────────────────────┐
│  Frontend DataTable                                       │
│  Görünür kolonlar: [name, code, status, createdAt]       │
│                                                           │
│  GET /api/tasks?fields=name,code,status,createdAt        │
│                 &sort=createdAt:desc                       │
│                 &filter[status]=OPEN                       │
│                 &page=1&pageSize=20                        │
└──────────────────────┬───────────────────────────────────┘
                       ▼
┌──────────────────────────────────────────────────────────┐
│  Backend Controller                                       │
│  [FromQuery] ListQueryParams queryParams                 │
│                                                           │
│  1. FieldRegistry → İzin verilen alanları doğrula        │
│  2. DynamicProjectionService → EF Core Select() oluştur  │
│  3. Filtreleme, sıralama, sayfalama uygula               │
└──────────────────────┬───────────────────────────────────┘
                       ▼
┌──────────────────────────────────────────────────────────┐
│  PostgreSQL                                               │
│  SELECT name, code, status, created_at                   │
│  FROM tasks                                               │
│  WHERE tenant_id = '...' AND status = 'OPEN'             │
│  ORDER BY created_at DESC                                 │
│  LIMIT 20 OFFSET 0                                        │
│                                                           │
│  ❌ SELECT * kullanılmaz!                                 │
└──────────────────────────────────────────────────────────┘
```

#### Backend Implementasyon

**1. ListQueryParams — Ortak sorgu modeli**

```csharp
// Application/Common/Models/ListQueryParams.cs
public class ListQueryParams
{
    /// <summary>
    /// İstenen alanlar (virgülle ayrılmış): "name,code,status,createdAt"
    /// Boş bırakılırsa varsayılan alanlar döner
    /// </summary>
    [FromQuery(Name = "fields")]
    public string? Fields { get; set; }

    [FromQuery(Name = "sort")]
    public string? Sort { get; set; }           // "createdAt:desc"

    [FromQuery(Name = "page")]
    public int Page { get; set; } = 1;

    [FromQuery(Name = "pageSize")]
    public int PageSize { get; set; } = 20;

    [FromQuery(Name = "search")]
    public string? Search { get; set; }

    // Parsed fields listesi
    public List<string> GetFieldList()
    {
        if (string.IsNullOrWhiteSpace(Fields))
            return new List<string>();
        
        return Fields.Split(',', StringSplitOptions.RemoveEmptyEntries)
                     .Select(f => f.Trim())
                     .ToList();
    }
}
```

**2. FieldRegistry — Entity başına izin verilen alan tanımları**

```csharp
// Application/Common/Projection/FieldRegistry.cs
public static class FieldRegistry
{
    // Her entity için izin verilen alanlar ve varsayılan liste alanları
    private static readonly Dictionary<Type, EntityFieldConfig> _configs = new()
    {
        [typeof(TaskEntity)] = new EntityFieldConfig
        {
            // DataTable'da varsayılan görünür kolonlar
            DefaultListFields = new[] { "id", "code", "name", "status", "priority", "assignedTo", "createdAt" },
            // API'den istenebilecek tüm alanlar (güvenlik: hassas alanlar hariç)
            AllowedFields = new[] { "id", "code", "name", "description", "status", "priority",
                                     "assignedTo", "requestedBy", "slaId", "slaDueDate",
                                     "startedAt", "completedAt", "createdAt", "updatedAt" }
        },
        [typeof(Building)] = new EntityFieldConfig
        {
            DefaultListFields = new[] { "id", "name", "code", "address", "status", "createdAt" },
            AllowedFields = new[] { "id", "name", "code", "address", "areaMeasurement",
                                     "contractor", "operator", "owner", "phase", "status",
                                     "projectName", "siteName", "createdAt", "updatedAt" }
        },
        // ... diğer entity'ler
    };

    public static string[] GetDefaultFields<T>() =>
        _configs.TryGetValue(typeof(T), out var config) 
            ? config.DefaultListFields 
            : new[] { "id", "name" };

    public static string[] ValidateFields<T>(List<string> requested)
    {
        if (!_configs.TryGetValue(typeof(T), out var config))
            return new[] { "id", "name" };

        if (requested.Count == 0)
            return config.DefaultListFields;

        // Sadece izin verilen alanları geçir, id her zaman dahil
        var validated = requested
            .Where(f => config.AllowedFields.Contains(f, StringComparer.OrdinalIgnoreCase))
            .ToList();

        if (!validated.Contains("id"))
            validated.Insert(0, "id");

        return validated.ToArray();
    }
}

public class EntityFieldConfig
{
    public string[] DefaultListFields { get; set; } = Array.Empty<string>();
    public string[] AllowedFields { get; set; } = Array.Empty<string>();
}
```

**3. DynamicProjectionService — EF Core Dinamik Select() Builder**

```csharp
// Application/Common/Projection/DynamicProjectionService.cs
public class DynamicProjectionService : IDynamicProjection
{
    /// <summary>
    /// İstenen alanlara göre dinamik Select() expression oluşturur.
    /// Sonuç Dictionary<string, object?> olarak döner (esnek JSON serialization).
    /// </summary>
    public IQueryable<Dictionary<string, object?>> ProjectFields<T>(
        IQueryable<T> query, 
        string[] fields) where T : class
    {
        var parameter = Expression.Parameter(typeof(T), "e");
        
        // Dictionary<string, object?> oluşturan expression
        var bindings = fields.Select(field =>
        {
            var propName = ToPascalCase(field);
            var property = typeof(T).GetProperty(propName, 
                BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
            
            if (property == null)
                return null;

            var propertyAccess = Expression.Property(parameter, property);
            var converted = Expression.Convert(propertyAccess, typeof(object));
            
            return new { Key = field, Value = converted };
        })
        .Where(b => b != null)
        .ToList();

        // EF Core: SELECT field1, field2, field3 ...
        return query.Select(e => bindings.ToDictionary(
            b => b!.Key,
            b => (object?)EF.Property<object>(e, ToPascalCase(b!.Key))
        ));
    }

    /// <summary>
    /// Tip-güvenli projection: DTO'ya dinamik map.
    /// Kullanılmayan alanlar null/default kalır.
    /// </summary>
    public IQueryable<TDto> ProjectToDto<TEntity, TDto>(
        IQueryable<TEntity> query,
        string[] fields) where TEntity : class where TDto : class, new()
    {
        var parameter = Expression.Parameter(typeof(TEntity), "e");
        var dtoType = typeof(TDto);
        
        var memberBindings = fields
            .Select(field =>
            {
                var entityProp = typeof(TEntity).GetProperty(ToPascalCase(field),
                    BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                var dtoProp = dtoType.GetProperty(ToPascalCase(field),
                    BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                
                if (entityProp == null || dtoProp == null) return null;

                return Expression.Bind(
                    dtoProp,
                    Expression.Property(parameter, entityProp)
                ) as MemberBinding;
            })
            .Where(b => b != null)
            .ToList();

        var body = Expression.MemberInit(Expression.New(dtoType), memberBindings!);
        var selector = Expression.Lambda<Func<TEntity, TDto>>(body, parameter);
        
        return query.Select(selector);
    }

    private static string ToPascalCase(string camelCase) =>
        char.ToUpperInvariant(camelCase[0]) + camelCase[1..];
}
```

**4. Controller Kullanım Örneği**

```csharp
// API/Controllers/WorkOrder/TasksController.cs
[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly IMediator _mediator;

    [HttpGet]
    public async Task<ActionResult<PaginatedList<TaskListDto>>> GetTasks(
        [FromQuery] ListQueryParams queryParams)
    {
        // MediatR query handler'a fields bilgisini taşı
        var query = new GetTasksQuery
        {
            Fields = FieldRegistry.ValidateFields<TaskEntity>(queryParams.GetFieldList()),
            Page = queryParams.Page,
            PageSize = queryParams.PageSize,
            Sort = queryParams.Sort,
            Search = queryParams.Search
        };

        var result = await _mediator.Send(query);
        return Ok(result);
    }
}

// Application/WorkOrder/Queries/GetTasksQuery.cs
public class GetTasksQueryHandler : IRequestHandler<GetTasksQuery, PaginatedList<TaskListDto>>
{
    private readonly IApplicationDbContext _db;
    private readonly IDynamicProjection _projection;

    public async Task<PaginatedList<TaskListDto>> Handle(
        GetTasksQuery request, CancellationToken ct)
    {
        var query = _db.Tasks
            .AsNoTracking()
            .Where(t => !t.IsDeleted);

        // Filtreleme
        if (!string.IsNullOrEmpty(request.Search))
            query = query.Where(t => t.Name.Contains(request.Search) 
                                  || t.Code.Contains(request.Search));

        // Sıralama
        query = ApplySorting(query, request.Sort);

        // ✅ Dinamik Projection — sadece istenen alanlar çekilir
        var projected = _projection.ProjectToDto<TaskEntity, TaskListDto>(
            query, request.Fields);

        // Sayfalama
        return await PaginatedList<TaskListDto>.CreateAsync(
            projected, request.Page, request.PageSize);
    }
}
```

#### Frontend Implementasyon

**1. DataTable Bileşeni — Kolon tanımı ve `fields` gönderimi**

```tsx
// components/common/DataTable/types.ts
export interface ColumnDef<T> {
  key: string;               // API field adı: "name", "status", "createdAt"
  title: string;              // Görünen başlık: "İş Emri Adı"
  dataIndex: string;          // Antd table dataIndex
  visible: boolean;           // Kullanıcının gösterip/gizlediği
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, record: T) => React.ReactNode;
  width?: number;
  fixed?: 'left' | 'right';
  alwaysVisible?: boolean;    // id, code gibi her zaman gönderilecek alanlar
}

export interface DataTableConfig<T> {
  columns: ColumnDef<T>[];
  endpoint: string;           // "/api/tasks"
  defaultSort?: string;       // "createdAt:desc"
  storageKey?: string;        // localStorage key for column preferences
}
```

**2. useDataTable Hook — Görünür kolonları API'ye gönderme**

```tsx
// components/common/DataTable/useDataTable.ts
import { useQuery } from '@tanstack/react-query';
import { useState, useMemo, useCallback } from 'react';
import { apiClient } from '@/api/client';

export function useDataTable<T>(config: DataTableConfig<T>) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState(config.defaultSort);
  const [search, setSearch] = useState('');
  
  // Kolon görünürlüğünü yönet (localStorage'a kaydet)
  const [columns, setColumns] = useState<ColumnDef<T>[]>(() => {
    const saved = localStorage.getItem(config.storageKey || config.endpoint);
    if (saved) {
      const savedVisibility = JSON.parse(saved) as Record<string, boolean>;
      return config.columns.map(col => ({
        ...col,
        visible: savedVisibility[col.key] ?? col.visible,
      }));
    }
    return config.columns;
  });

  // ✅ Sadece görünür kolonların key'lerini API'ye gönder
  const visibleFields = useMemo(() => 
    columns
      .filter(col => col.visible || col.alwaysVisible)
      .map(col => col.key),
    [columns]
  );

  // API isteği — fields parametresi ile
  const { data, isLoading, refetch } = useQuery({
    queryKey: [config.endpoint, { fields: visibleFields, page, pageSize, sort, search }],
    queryFn: () => apiClient.get(config.endpoint, {
      params: {
        fields: visibleFields.join(','),  // ✅ "id,name,code,status,createdAt"
        page,
        pageSize,
        sort,
        search: search || undefined,
      }
    }).then(res => res.data),
  });

  // Kolon göster/gizle
  const toggleColumn = useCallback((key: string) => {
    setColumns(prev => {
      const next = prev.map(col => 
        col.key === key && !col.alwaysVisible 
          ? { ...col, visible: !col.visible }
          : col
      );
      // localStorage'a kaydet
      const visibility = Object.fromEntries(next.map(c => [c.key, c.visible]));
      localStorage.setItem(config.storageKey || config.endpoint, JSON.stringify(visibility));
      return next;
    });
  }, [config]);

  return {
    data: data?.items ?? [],
    total: data?.totalCount ?? 0,
    columns,
    visibleFields,
    isLoading,
    page, setPage,
    pageSize, setPageSize,
    sort, setSort,
    search, setSearch,
    toggleColumn,
    refetch,
  };
}
```

**3. DataTable Bileşeni**

```tsx
// components/common/DataTable/DataTable.tsx
import { Table, Input, Button, Popover, Checkbox, Space } from 'antd';
import { SettingOutlined, SearchOutlined } from '@ant-design/icons';
import { useDataTable, DataTableConfig, ColumnDef } from './useDataTable';

export function DataTable<T extends Record<string, any>>(props: { 
  config: DataTableConfig<T> 
}) {
  const {
    data, total, columns, isLoading,
    page, setPage, pageSize, setPageSize,
    search, setSearch, sort, setSort,
    toggleColumn, refetch,
  } = useDataTable(props.config);

  // Ant Design table kolonlarına dönüştür (sadece visible olanlar)
  const antColumns = columns
    .filter(col => col.visible || col.alwaysVisible)
    .map(col => ({
      title: col.title,
      dataIndex: col.dataIndex,
      key: col.key,
      sorter: col.sortable,
      width: col.width,
      fixed: col.fixed,
      render: col.render,
    }));

  return (
    <div>
      {/* Üst toolbar: arama + kolon seçici */}
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Input.Search
          placeholder="Ara..."
          prefix={<SearchOutlined />}
          onSearch={setSearch}
          allowClear
          style={{ width: 300 }}
        />
        {/* ⚙️ Kolon görünürlük ayarları */}
        <Popover
          title="Görünür Kolonlar"
          trigger="click"
          content={
            <div style={{ maxHeight: 300, overflow: 'auto' }}>
              {columns.filter(c => !c.alwaysVisible).map(col => (
                <div key={col.key}>
                  <Checkbox
                    checked={col.visible}
                    onChange={() => toggleColumn(col.key)}
                  >
                    {col.title}
                  </Checkbox>
                </div>
              ))}
            </div>
          }
        >
          <Button icon={<SettingOutlined />}>Kolonlar</Button>
        </Popover>
      </Space>

      {/* Tablo */}
      <Table
        rowKey="id"
        dataSource={data}
        columns={antColumns}
        loading={isLoading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => { setPage(p); setPageSize(ps); },
        }}
        onChange={(_pagination, _filters, sorter: any) => {
          if (sorter.field) {
            setSort(`${sorter.field}:${sorter.order === 'ascend' ? 'asc' : 'desc'}`);
          }
        }}
      />
    </div>
  );
}
```

**4. Sayfa Kullanım Örneği**

```tsx
// pages/workorder/TaskListPage.tsx
import { DataTable, DataTableConfig, ColumnDef } from '@/components/common/DataTable';
import { Tag } from 'antd';

const taskColumns: ColumnDef<any>[] = [
  { key: 'id',        title: 'ID',         dataIndex: 'id',        visible: false, alwaysVisible: true },
  { key: 'code',      title: 'Kod',        dataIndex: 'code',      visible: true,  sortable: true },
  { key: 'name',      title: 'İş Emri',    dataIndex: 'name',      visible: true,  sortable: true },
  { key: 'status',    title: 'Durum',       dataIndex: 'status',    visible: true,  sortable: true,
    render: (val) => <Tag color={val === 'OPEN' ? 'blue' : 'green'}>{val}</Tag> },
  { key: 'priority',  title: 'Öncelik',     dataIndex: 'priority',  visible: true },
  { key: 'assignedTo',title: 'Atanan',      dataIndex: 'assignedTo',visible: true },
  { key: 'createdAt', title: 'Oluşturulma', dataIndex: 'createdAt', visible: true,  sortable: true },
  { key: 'slaDueDate',title: 'SLA Bitiş',   dataIndex: 'slaDueDate',visible: false, sortable: true },
  { key: 'completedAt',title:'Tamamlanma',  dataIndex: 'completedAt',visible: false },
];

const taskTableConfig: DataTableConfig<any> = {
  columns: taskColumns,
  endpoint: '/api/tasks',
  defaultSort: 'createdAt:desc',
  storageKey: 'task-list-columns',
};

export default function TaskListPage() {
  return (
    <div>
      <h1>İş Emirleri</h1>
      {/* ✅ Tek satır ile tam fonksiyonel tablo */}
      <DataTable config={taskTableConfig} />
    </div>
  );
}

// Kullanıcı "SLA Bitiş" kolonunu açarsa:
// → API isteği: GET /api/tasks?fields=id,code,name,status,priority,assignedTo,createdAt,slaDueDate
// → SQL: SELECT id, code, name, status, priority, assigned_to, created_at, sla_due_date FROM tasks
```

---

## 9. Entegrasyon Planı

### SAP RE-FX _(⏳ Post-MVP)_

> ⚠️ **İlk aşamada yapılmayacak.** Altyapı (Kafka topic, event modeli) hazır bırakılacak.

```csharp
// Post-MVP'de implementasyon:
public class SapIntegrationService
{
    // Mevcut wintegration/Server/src/sap/ modülünün karşılığı
    // NTLM auth ile SAP web service'lerine bağlantı
    // Transaction tipleri: Create(1), Update(2), Block(3), Unblock(4)
    
    public async Task SyncMahalToSap(Space space) { ... }
    public async Task SyncFromSap(SapTransaction transaction) { ... }
}
```

### Siemens Desigo CC _(⏳ Post-MVP)_

> ⚠️ **İlk aşamada yapılmayacak.** Alarm event modeli tanımlanacak ama consumer aktif olmayacak.

```csharp
// Post-MVP'de implementasyon:
public class SiemensIntegrationService
{
    // BMS alarmları dinleme
    // Alarm → Otomatik iş emri oluşturma
}
```

### Keycloak

```csharp
// Program.cs
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = "https://keycloak.example.com/realms/{realm}";
        options.Audience = "ifm_facility_client";
    });
```

---

## 10. DevOps & Deployment

### Docker

```dockerfile
# Multi-stage Dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app .
EXPOSE 8080
ENTRYPOINT ["dotnet", "WindeskFM.API.dll"]
```

### Docker Compose

```yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    depends_on: [postgres, redis, minio]
    environment:
      - ConnectionStrings__Default=Host=postgres;Database=windeskfm;...
      
  client:
    build: ./client
    ports: ["3000:3000"]
    
  postgres:
    image: postgres:16-alpine
    volumes: [pgdata:/var/lib/postgresql/data]
    
  redis:
    image: redis:7-alpine
    
  minio:
    image: minio/minio
    
  keycloak:
    image: quay.io/keycloak/keycloak:24.0

volumes:
  pgdata:
```

### CI/CD (GitHub Actions)

```yaml
# Basit pipeline
- Build .NET
- Run unit tests
- Build React client
- Docker build & push
- Deploy to server
```

---

## 📌 Hemen Başlangıç Komutları

```bash
# 1. Solution oluştur
mkdir WindeskFM && cd WindeskFM
dotnet new sln -n WindeskFM

# 2. Projeler oluştur
dotnet new classlib -n WindeskFM.Domain -o src/WindeskFM.Domain
dotnet new classlib -n WindeskFM.Application -o src/WindeskFM.Application
dotnet new classlib -n WindeskFM.Infrastructure -o src/WindeskFM.Infrastructure
dotnet new webapi -n WindeskFM.API -o src/WindeskFM.API
dotnet new xunit -n WindeskFM.UnitTests -o tests/WindeskFM.UnitTests

# 3. Solution'a ekle
dotnet sln add src/WindeskFM.Domain
dotnet sln add src/WindeskFM.Application
dotnet sln add src/WindeskFM.Infrastructure
dotnet sln add src/WindeskFM.API
dotnet sln add tests/WindeskFM.UnitTests

# 4. Referanslar
dotnet add src/WindeskFM.Application reference src/WindeskFM.Domain
dotnet add src/WindeskFM.Infrastructure reference src/WindeskFM.Application
dotnet add src/WindeskFM.API reference src/WindeskFM.Infrastructure

# 5. Temel NuGet paketleri
cd src/WindeskFM.Infrastructure
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
dotnet add package Microsoft.EntityFrameworkCore.Tools
dotnet add package Confluent.Kafka

cd ../WindeskFM.Application
dotnet add package MediatR
dotnet add package FluentValidation
dotnet add package AutoMapper.Extensions.Microsoft.DependencyInjection

cd ../WindeskFM.API
dotnet add package Swashbuckle.AspNetCore
dotnet add package Serilog.AspNetCore
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer

# 6. React client
cd ../../
npm create vite@latest client -- --template react-ts
cd client && npm install antd @ant-design/icons zustand @tanstack/react-query axios react-router-dom i18next react-i18next
```

---

## ✅ Özet Karar Tablosu

| Konu | Mevcut | Yeni |
|------|--------|------|
| Mimari | 11 Mikroservis | Modüler Monolit |
| Backend | NestJS (Node.js) | .NET Core 8 |
| Frontend | React + Vite | React + Vite (aynı) |
| DB | Neo4j + MongoDB | PostgreSQL (tek) |
| ORM | Mongoose + Neo4j OGM | EF Core 8 |
| Cache | Redis | Redis (aynı) |
| Messaging (sync) | Kafka (inter-service) | MediatR (in-process CQRS) |
| Messaging (async) | Kafka (KafkaJS) | Kafka (Confluent.Kafka) — **korunuyor** |
| Auth | Keycloak | Keycloak (aynı) |
| API | GraphQL + REST | REST (Swagger) |
| State Mgmt | Redux + Zustand | Zustand + React Query |
| UI Kit | PrimeReact + MUI | Ant Design 5 |
| Background | Bull Queue | Hangfire |
| File Storage | MinIO | MinIO (aynı) |
| Realtime | Socket.io | SignalR |
| Logging | Pino + Winston | Serilog |
| Testing | Jest + Cypress | xUnit + Playwright |
| Anket | LimeSurvey | Basit kendi modülü |
| CI/CD | GitHub Actions | GitHub Actions (aynı) |
