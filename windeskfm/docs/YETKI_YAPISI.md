# WinDeskFM — Yetki (Authorization) Yapısı

> **Tarih:** 2026-02-19  
> **Sistem:** WinDeskFM Mikro-Servis & Monorepo  
> **Teknoloji:** NestJS (Backend), React (Frontend), Keycloak (IAM)

---

## 📑 İçindekiler

1. [Genel Bakış](#1-genel-bakış)
2. [Keycloak Entegrasyonu](#2-keycloak-entegrasyonu)
3. [Rol Hiyerarşisi](#3-rol-hiyerarşisi)
   - 3.1 [Composite (Bileşik) Roller](#31-composite-bileşik-roller)
   - 3.2 [Sub (Alt) Roller — CRUD Bazlı](#32-sub-alt-roller--crud-bazlı)
   - 3.3 [Servis Bazlı Client Roller (UserRoles)](#33-servis-bazlı-client-roller-userroles)
4. [Backend Yetki Mekanizmaları](#4-backend-yetki-mekanizmaları)
   - 4.1 [Global Guard Katmanı (Keycloak Module)](#41-global-guard-katmanı-keycloak-module)
   - 4.2 [`@Roles` Decorator — nest-keycloak-connect](#42-roles-decorator--nest-keycloak-connect)
   - 4.3 [`@CustomRoles` Decorator + `KeycloakRolesAndGuard` / `KeycloakRolesOrGuard`](#43-customroles-decorator--keycloakrolesandguard--keycloakrolesorguard)
   - 4.4 [`@RoleChecking` Decorator + `CustomRoleInterceptor`](#44-rolechecking-decorator--customroleinterceptor)
   - 4.5 [`GroupAdminGuard` — Workspace Bazlı Yetkilendirme](#45-groupadminguard--workspace-bazlı-yetkilendirme)
   - 4.6 [`@Unprotected` — Korumasız Endpoint'ler](#46-unprotected--korumasız-endpointler)
   - 4.7 [`@AuthenticatedUserRoles` — Token'dan Rol Çıkarma](#47-authenticateduserroles--tokendan-rol-çıkarma)
5. [Frontend Yetki Mekanizmaları](#5-frontend-yetki-mekanizmaları)
   - 5.1 [Keycloak Client Yapılandırması](#51-keycloak-client-yapılandırması)
   - 5.2 [Auth State (Redux Slice)](#52-auth-state-redux-slice)
   - 5.3 [Roles Reducer](#53-roles-reducer)
   - 5.4 [`RoleAccessMap` — Sayfa Bazlı Erişim Haritası](#54-roleaccessmap--sayfa-bazlı-erişim-haritası)
   - 5.5 [Feature Flag Panel — RoleBasedGuard](#55-feature-flag-panel--rolebasedguard)
6. [Keycloak Rol Oluşturma Script'i](#6-keycloak-rol-oluşturma-scripti)
7. [Oturum Yönetimi](#7-oturum-yönetimi)
8. [Servis Bazlı Rol Dağılımı](#8-servis-bazlı-rol-dağılımı)
9. [Yetki Akış Diyagramı](#9-yetki-akış-diyagramı)
10. [Dikkat Edilmesi Gerekenler & Notlar](#10-dikkat-edilmesi-gerekenler--notlar)

---

## 1. Genel Bakış

WinDeskFM, **Keycloak** tabanlı bir kimlik ve erişim yönetimi (IAM) altyapısı kullanır. Yetkilendirme, birden çok katmanda gerçekleştirilir:

```
┌─────────────────────────────────────────────────────────────┐
│                       KULLANICI                             │
│              (Keycloak Token ile giriş)                      │
└──────────────────────┬──────────────────────────────────────┘
                       │
          ┌────────────▼────────────┐
          │    FRONTEND (React)     │
          │  • RoleAccessMap        │
          │  • MenuRole enum        │
          │  • auth slice / roles   │
          └────────────┬────────────┘
                       │ HTTP / GraphQL
          ┌────────────▼────────────┐
          │    BACKEND (NestJS)     │
          │  Katman 1: AuthGuard    │
          │  Katman 2: ResourceGuard│
          │  Katman 3: RoleGuard    │
          │  Katman 4: Custom Guards│
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │      KEYCLOAK           │
          │  • Realm Roller         │
          │  • Client Roller        │
          │  • Composite Roller     │
          └─────────────────────────┘
```

**Temel prensipler:**
- Her API isteği bir **JWT Bearer Token** taşır
- Token, Keycloak tarafından doğrulanır (veya `TokenValidation.NONE` ile token'ın decode edilmesiyle)
- Roller `resource_access[clientId].roles` alanından okunur
- Backend'de **3 seviyeli global guard** + **özel guard/interceptor** kombinasyonu kullanılır
- Frontend'de sayfa bazlı `RoleAccessMap` ile menü/rota erişimi kontrol edilir

---

## 2. Keycloak Entegrasyonu

Her mikro servis, `KeycloakModule` adlı bir NestJS modülü aracılığıyla Keycloak'a bağlanır.

### Yapılandırma

```typescript
// keycloak.module.ts (Her serviste mevcut)
KeycloakConnectModule.registerAsync({
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    authServerUrl: configService.get('KEYCLOAK_URL'),
    realm: configService.get('KEYCLOAK_REALM'),
    clientId: configService.get('KEYCLOAK_CLIENT_ID'),
    secret: configService.get('KEYCLOAK_CLIENT_SECRET'),
    tokenValidation: TokenValidation.NONE
  }),
  inject: [ConfigService],
});
```

### Ortam Değişkenleri

| Değişken | Açıklama |
|---|---|
| `KEYCLOAK_URL` | Keycloak sunucu URL'i (örn: `https://keycloak.domain.com/auth`) |
| `KEYCLOAK_REALM` | Keycloak realm adı |
| `KEYCLOAK_CLIENT_ID` | Servisin Keycloak client ID'si (örn: `ifm_facility_client`) |
| `KEYCLOAK_CLIENT_SECRET` | Client secret |
| `KEYCLOAK_ADMIN_URL` | Admin API URL'i (rol sorgulama için) |

> **⚠️ Not:** `tokenValidation: TokenValidation.NONE` ayarı, token'ın Keycloak sunucusuna gönderilmeden lokal olarak decode edilmesi anlamına gelir. Bu performans avantajı sağlar ancak token iptal (revocation) senaryolarında dikkat gerektirir.

---

## 3. Rol Hiyerarşisi

Sistemde **3 farklı seviyede** rol tanımı mevcuttur:

### 3.1 Composite (Bileşik) Roller

Bileşik roller, iş fonksiyonlarına karşılık gelen üst-düzey rol gruplarıdır. Her bileşik rol, birden çok alt rolü (sub role) kapsayabilir.

**Dosya:** `roles.enum.ts` (Users/Facility Server)

| Enum Adı | Keycloak Değeri | Açıklama |
|---|---|---|
| `EndUser` | `end_user` | Son kullanıcı (sınırlı erişim) |
| `Technician` | `technician` | Teknik personel |
| `Manager` | `manager` | Teknik yönetici |
| `PowerUser` | `power_user` | Güçlü kullanıcı |
| `Admin` | `admin` | Yönetici |
| `AssetManager` | `asset_manager` | Varlık yöneticisi |
| `MaintenanceManager` | `maintenance_manager` | Bakım yöneticisi |
| `Management` | `management` | Üst düzey yönetim |
| `ServiceManager` | `services_manager` | Hizmet yöneticisi |
| `HelpDeskUser` | `helpdesk_user` | Teknik yardım masası |
| `HelpDeskManager` | `helpdesk_manager` | Yardım masası yöneticisi |
| `HelpDeskOperator` | `helpdesk_operator` | Yardım masası operatörü |
| `WarehouseUser` | `warehouse_user` | Depo sorumlusu |
| `SystemAdmin` | `system_admin` | Sistem yöneticisi |
| `SpaceManager` | `space_manager` | Alan/mekan yöneticisi |
| `EmployeeManager` | `employee_manager` | Çalışan yöneticisi |
| `SupportPlanner` | `support_planner` | Destek planlayıcı |
| `SupportManager` | `support_manager` | Destek yöneticisi |
| `SupportStaff` | `support_staff` | Destek personeli |
| `SupportHelpdesk` | `support_helpdesk` | Destek yardım masası |
| `OperationManager` | `operation_manager` | Operasyon yöneticisi |
| `OperationUser` | `operation_user` | Operasyon kullanıcısı |
| `CallCenterOperator` | `callcenter_operator` | Çağrı merkezi operatörü |
| `BackofficeOffier` | `backoffice_offier` | Back-office sorumlusu |
| `WorkspaceManager` | `workspace-manager` | Çalışma alanı yöneticisi |
| `ApplicationAdmin` | `application_admin` | Uygulama yöneticisi |
| `AssetLocationManager` | `asset_location_manager` | Varlık konum yöneticisi |
| `User_Group_Administrator` | `user_group_administrator` | Kullanıcı grubu yöneticisi |
| `PerformanceReportsUser` | `performance_reports_user` | Performans raporları kullanıcısı |
| `AudioRecordingUser` | `audio_recording_user` | Ses kaydı kullanıcısı |

### 3.2 Sub (Alt) Roller — CRUD Bazlı

Alt roller, her varlık/modül için CRUD (Create, Read, Update, Delete) işlemlerine karşılık gelir.

**Dosya:** `roles.enum.ts`

| Modül | Create | Read | Update | Delete |
|---|---|---|---|---|
| **Workorder** | `create_workorder` | `read_workorder` | `update_workorder` | — |
| **Issue** | `create_issue` | `read_issue` | `update_issue` | — |
| **Asset Component** | `create_asset_component` | `read_asset_component` | `update_asset_component` | `delete_asset_component` |
| **Asset Definitions** | `create_asset_definitions` | `read_asset_definitions` | `update_asset_definitions` | `delete_asset_definitions` |
| **Material** | `create_material` | `read_material` | `update_material` | `delete_material` |
| **Resource** | `create_resource` | `read_resource` | `update_resource` | `delete_resource` |
| **Warehouse** | `create_warehouse` | `read_warehouse` | `update_warehouse` | `delete_warehouse` |
| **Maintenance** | `create_maintenance` | `read_maintenance` | `update_maintenance` | `delete_maintenance` |
| **Maintenance Checklist** | `create_maintenance_checklist` | `read_maintenance_checklist` | `update_maintenance_checklist` | `delete_maintenance_checklist` |
| **Support Services** | `create_support_services` | `read_support_services` | `update_support_services` | `delete_support_services` |
| **Support Checklist** | `create_support_checklist` | `read_support_checklist` | `update_support_checklist` | `delete_support_checklist` |
| **SLA** | `create_sla` | `read_sla` | `update_sla` | `delete_sla` |
| **SLA Calendar** | `create_sla_calendar` | `read_sla_calendar` | `update_sla_calendar` | `delete_sla_calendar` |
| **Architecture** | `create_architecture` | `read_architecture` | `update_architecture` | `delete_architecture` |
| **Contact List** | `create_contact_list` | `read_contact_list` | `update_contact_list` | `delete_contact_list` |
| **User** | `create_user` | `read_user` | `update_user` | `delete_user` |
| **Workspace** | `create_workspace` | `read_workspace` | `update_workspace` | `delete_workspace` |
| **Facility Definitions** | `create_facility_definitions` | `read_facility_definitions` | `update_facility_definitions` | `delete_facility_definitions` |
| **User Group** | — | — | `updateUserGroup` | — |

### 3.3 Servis Bazlı Client Roller (UserRoles)

Her mikro servisin kendi `keycloak.role.enum.ts` dosyasında, o servise özel client rolleri tanımlıdır. Bu roller `resource_access[clientId].roles` yapısı üzerinden Keycloak token'ından okunur. Detaylı dağılımı [Bölüm 8](#8-servis-bazlı-rol-dağılımı)'de bulabilirsiniz.

---

## 4. Backend Yetki Mekanizmaları

### 4.1 Global Guard Katmanı (Keycloak Module)

`KeycloakModule` her servise import edildiğinde **3 adet global guard** otomatik olarak devreye girer:

```typescript
providers: [
  // Katman 1: Token doğrulama — 401 Unauthorized
  { provide: APP_GUARD, useClass: AuthGuard },

  // Katman 2: Resource koruması — @Resource ve @Scopes ile çalışır
  { provide: APP_GUARD, useClass: ResourceGuard },

  // Katman 3: Rol koruması — @Roles ile çalışır
  { provide: APP_GUARD, useClass: RoleGuard },
]
```

**Katman akışı:**
1. **AuthGuard:** Bearer token doğrular. Token yoksa veya geçersizse → `401 Unauthorized`
2. **ResourceGuard:** `@Resource` ve `@Scopes` decorator'ları ile işaretlenmiş endpoint'leri korur (permissive — işaretlenmemiş endpoint'lere müdahale etmez)
3. **RoleGuard:** `@Roles` decorator'ı ile işaretlenmiş endpoint'leri korur (permissive — işaretlenmemiş endpoint'lere müdahale etmez)

### 4.2 `@Roles` Decorator — nest-keycloak-connect

`nest-keycloak-connect` paketinin yerleşik decorator'ıdır. Global `RoleGuard` tarafından kontrol edilir.

```typescript
// Kullanım örneği:
@Roles({ roles: [SubRoles.ReadWarehouse] })
@Get('/list')
async getList(@Headers() header) { ... }

// Birden fazla rol gerektiğinde (AND koşulu):
@Roles({ roles: [SubRoles.UpdateWarehouse, SubRoles.UpdateMaterial] })
@Put('/update')
async update(@Body() dto, @Headers() header) { ... }
```

**Davranış:** Kullanıcı belirtilen rollerin **tümüne** sahip olmalıdır.

### 4.3 `@CustomRoles` Decorator + `KeycloakRolesAndGuard` / `KeycloakRolesOrGuard`

`nest-keycloak-connect`'in yerleşik guard'larına ek olarak, özel guard'lar geliştirilmiştir.

**Dosya:** `roles.decorator.ts`, `keycloak-roles.guard.ts`

```typescript
// Decorator tanımı:
export const CustomRoles = (...roles: string[]) => SetMetadata('customRoles', roles);
```

İki farklı guard uygulaması mevcuttur:

#### KeycloakRolesAndGuard (VE Koşulu)
```typescript
// Kullanıcı TÜM rollere sahip olmalı
const hasAllRoles = requiredRoles.every(
  role => user?.resource_access[clientId]?.roles?.includes(role)
);
```

#### KeycloakRolesOrGuard (VEYA Koşulu)
```typescript
// Kullanıcı rollerden EN AZ BİRİNE sahip olmalı
const hasAtLeastOneRole = requiredRoles.some(
  role => user?.resource_access[clientId]?.roles?.includes(role)
);
```

**Kullanım örneği:**
```typescript
@UseGuards(KeycloakRolesAndGuard)
@CustomRoles(SubRoles.ReadArchitecture, SubRoles.ReadMaterial, SubRoles.ReadResource)
@Get('/relations')
async getRelations() { ... }
```

### 4.4 `@RoleChecking` Decorator + `CustomRoleInterceptor`

Bu mekanizma, **Keycloak Admin API'si** üzerinden kullanıcının rollerini çekerek doğrulama yapar. Redis önbellekleme ile performans optimize edilir.

**Dosya:** `api-roles.decorator.ts`

```typescript
// Decorator tanımı:
interface RoleInterface {
  key: string;
  containerKey?: string;  // Workspace bağımlı roller için
}
export const RoleChecking = (...roles: RoleInterface[]) =>
  applyDecorators(SetMetadata('roleNames', roles));
```

**Akış:**
1. `@RoleChecking` ile endpoint'e gerekli roller tanımlanır
2. `CustomRoleInterceptor` devreye girer
3. JWT token'dan `userId` (sub) çıkarılır
4. Redis cache'de kullanıcının rolleri aranır (cache süresi: **300 saniye**)
5. Cache'de yoksa → Keycloak Admin API üzerinden roller çekilir:
   - `GET /admin/realms/{realm}/clients` → Client ID alınır
   - `GET /admin/realms/{realm}/users/{userId}/role-mappings/clients/{clientInternalId}` → Roller alınır
6. Sonuç cache'e yazılır
7. `checkPermissions()` ile roller kontrol edilir (AND koşulu: `every`)
8. Yetkisiz → `403 Forbidden`

**Workspace bağımlı roller:**
```typescript
// containerKey belirtildiğinde rol adı dinamik oluşturulur:
// pattern: {key}_{containerKey}_{workspaceId}
@RoleChecking({key: 'some_role', containerKey: 'container_name'})
```

> **⚠️ Not:** Bu mekanizmanın çoğu serviste yorum satırı olarak (`//@UseInterceptors(CustomRoleInterceptor)`) bırakıldığı görülmektedir. Aktif olarak kullanılan yerlerde dikkatli olunmalıdır.

### 4.5 `GroupAdminGuard` — Workspace Bazlı Yetkilendirme

Kullanıcı grubu yönetimi için özel bir guard. İki farklı yetki seviyesi kontrol eder:

**Dosya:** `quards/usergroup.admin.guard.ts`

```typescript
@Injectable()
export class GroupAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // roleType:
    // 0 = yetkisiz
    // 1 = user_group_administrator rolüne sahip
    // 2 = en az bir grubun yöneticisi
    // 3 = her ikisi de

    // 1. Keycloak rollerinde 'user_group_administrator' var mı?
    if (roles.includes('user_group_administrator')) {
      roleType = 1;
    }

    // 2. Kullanıcı herhangi bir grubun yöneticisi mi?
    else {
      const groups = await this.workSpaceService.groupsIManage(request.headers);
      if (groups?.length > 0) {
        roleType = 2;
      }
    }

    // roleType > 0 ise erişime izin ver
    // request.customRoleType olarak sonuç saklanır
    request.customRoleType = roleType;
    return roleType > 0;
  }
}
```

**Kullanım:**
```typescript
@UseGuards(GroupAdminGuard)
@Get('/workspace/members')
async getWorkspaceMembers(@Req() req) {
  const roleType = req.customRoleType;
  // roleType'a göre farklı iş mantığı uygulanabilir
}
```

### 4.6 `@Unprotected` — Korumasız Endpoint'ler

`nest-keycloak-connect` paketinden gelen `@Unprotected()` decorator'ı, global guard'ları devre dışı bırakır. Token doğrulaması yapılmaz.

**Kullanıldığı senaryolar:**
- Health check endpoint'leri (`/health`)
- Metrics endpoint'leri (`/metrics`)
- Cron job tetikleyicileri
- Service account endpoint'leri
- Kafka/Event listener controller'ları
- Activation (aktif etme) endpoint'leri
- Belirli webhook/callback endpoint'leri

```typescript
@Unprotected()
@Get('/health')
async health() {
  return { status: 'ok' };
}
```

### 4.7 `@AuthenticatedUserRoles` — Token'dan Rol Çıkarma

Parametrik bir decorator olup, mevcut kullanıcının rollerini controller method parametresi olarak enjekte eder.

**Dosya:** `authenticated-user-roles.decorator.ts`

```typescript
export const AuthenticatedUserRoles = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    // Hem HTTP hem GraphQL çalışır
    const request = ctx.getType() === 'http'
      ? ctx.switchToHttp().getRequest()
      : GqlExecutionContext.create(ctx).getContext().req;

    const tokenPayload = jwt.decode(authorization.split(' ')[1]);
    return {
      realm_roles: tokenPayload?.realm_access?.roles || [],
      resource_roles: tokenPayload?.resource_access || {}
    };
  },
);
```

**Kullanım:**
```typescript
@Get('/my-tasks')
async getMyTasks(@AuthenticatedUserRoles() userRoles) {
  // userRoles.realm_roles → realm seviyesindeki roller
  // userRoles.resource_roles → client bazlı roller
}
```

---

## 5. Frontend Yetki Mekanizmaları

### 5.1 Keycloak Client Yapılandırması

**Dosya:** `Facility/Client/src/keycloak.ts`

```typescript
const keycloakConfig: KeycloakConfig = {
  url: env.VITE_API_KEYCLOAK + "/auth",
  realm: env.VITE_API_KEYCLOAK_REALM,
  clientId: env.VITE_API_KEYCLOAK_CLIENTID,
};

const keycloak = new Keycloak(keycloakConfig);

// Singleton pattern — init sadece bir kez çağrılır
export const initKeycloak = (options) => {
  if (!initPromise) {
    initPromise = keycloak.init(options);
  }
  return initPromise;
};
```

### 5.2 Auth State (Redux Slice)

**Dosya:** `features/auth/authSlice.ts`

Login sonrası tutulan state:
```typescript
interface AuthState {
  auth: {
    auth?: boolean;      // Giriş yapıldı mı
    type?: string;       // Auth type
    token?: string;      // JWT token
    realm?: string;      // Keycloak realm
    firstName?: string;  // Kullanıcı adı
    lastName?: string;   // Kullanıcı soyadı
    username?: string;   // Kullanıcı adı (username)
    id?: string;         // Keycloak user ID
    roles?: string[];    // Client rolleri ← YETKİ KONTROLÜ İÇİN KULLANILIR
    realmRoles?: string[]; // Realm rolleri
  };
  httpHeaders: HttpHeaders;  // API çağrıları için header bilgileri
}
```

**Header yapısı:**
```typescript
interface HttpHeaders {
  Authorization: string;   // Bearer token
  userid: string;          // Kullanıcı ID
  username: string;        // Kullanıcı adı
  user: string;            // Kullanıcı bilgisi
  language?: string;       // Dil tercihi
  workSpaceId?: string;    // Aktif workspace ID
}
```

### 5.3 Roles Reducer

**Dosya:** `features/userRoles/rolesReducer.js`

İki ayrı rol listesi tutar:
- `roles` → Client bazlı roller (sayfa erişimi için)
- `realmRoles` → Realm seviyesindeki roller

```javascript
const initialState = {
  roles: [],      // Client rolleri
  realmRoles: [], // Realm rolleri
};
```

### 5.4 `RoleAccessMap` — Sayfa Bazlı Erişim Haritası

**Dosya:** `Facility/Client/src/roleConfig.ts` (~1500 satır)

Frontend'deki en kapsamlı yetki dosyasıdır. Her sayfa/rota için hangi composite rollerin erişebileceğini tanımlar.

```typescript
export const RoleAccessMap: Record<string, MenuRole[]> = {
  "/": [MenuRole.Manager, MenuRole.Technician, ... /* tüm roller */],

  // Sistem Yönetimi — Sadece System Admin ve Application Admin
  "system-administration": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "general-settings": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "company-information": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],

  // Tesis Yönetimi
  "facility-administrations": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],
  "workspaces": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  // Kullanıcı & Rol Yönetimi
  "user-role-management": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "user-management": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],
  "role-management": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  // Varlık Yönetimi
  "asset-management": [MenuRole.SystemAdmin, MenuRole.AssetManager, MenuRole.ApplicationAdmin,
                        MenuRole.WorkspaceManager, MenuRole.AssetLocationManager],

  // Teknik Servisler
  "tecnical-services": [MenuRole.SystemAdmin, MenuRole.Manager, MenuRole.MaintenanceManager,
                         MenuRole.Technician, MenuRole.HelpDeskUser, MenuRole.ApplicationAdmin,
                         MenuRole.WorkspaceManager],

  // Destek Hizmetleri
  "support-services": [MenuRole.SupportManager, MenuRole.SupportPlanner, MenuRole.SupportHelpdesk,
                        MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager,
                        MenuRole.SupportStaff],

  // Operasyon Merkezi
  "operation-center": [MenuRole.SystemAdmin, MenuRole.OperationManager, MenuRole.OperationUser,
                        MenuRole.CallCenterOperator, MenuRole.BackofficeOffier,
                        MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager, MenuRole.HelpDeskOperator],

  // Depo Yönetimi
  "material-warehouse-management": [MenuRole.SystemAdmin, MenuRole.WarehouseUser,
                                     MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  // Çalışan Yönetimi
  "employee-management": [MenuRole.SystemAdmin, MenuRole.EmployeeManager,
                           MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  // Raporlar & Analitik
  "analytics-reports": [MenuRole.SystemAdmin, MenuRole.Manager, /* ...birçok rol */ ],

  // ... ve 100+ sayfa daha
};
```

**Erişim kontrol mantığı:**
Frontend tarafında, kullanıcının `roles` dizisi ile `RoleAccessMap`'teki izin verilen roller karşılaştırılarak menü öğelerinin görünürlüğü ve rota erişimi kontrol edilir.

### 5.5 Feature Flag Panel — RoleBasedGuard

**Dosya:** `featureflag/panel/src/auth/guard/role-based-guard.tsx`

Feature flag paneli için rol bazlı UI bileşeni:
```typescript
export function RoleBasedGuard({ children, currentRole, acceptRoles }) {
  if (!acceptRoles.includes(currentRole)) {
    return <PermissionDeniedPage />; // veya null
  }
  return <>{children}</>;
}
```

---

## 6. Keycloak Rol Oluşturma Script'i

**Dosya:** `WorkOrder/keycloakRoleCreate.js`

Roller programatik olarak Keycloak'a oluşturulabilir:

```javascript
// Akış:
// 1. Admin token al (admin-cli client ile)
// 2. Target client'ı bul (clientId ile)
// 3. Her rol için POST /admin/realms/{realm}/clients/{id}/roles

const targetClientId = "ifm_facility_client";

const rolesToCreate = [
  { name: "Create Issue", description: "real", composite: false },
  { name: "Update Issue", description: "real", composite: false },
  { name: "Read Issue", description: "real", composite: false },
  // ...
];
```

Bu script, yeni roller eklenirken veya ortam kurulumu yapılırken kullanılır.

---

## 7. Oturum Yönetimi

**Dosya:** `components/Auth/FirstLoginSessionPrompt.tsx`

Çoklu oturum kontrolü yapılır:
- Kullanıcı giriş yaptığında aktif oturumları sorgulanır (`UserSessions` GraphQL query)
- Eğer başka aktif oturum varsa uyarı gösterilir
- Kullanıcı diğer oturumları sonlandırabilir veya devam edebilir
- WebSocket (`user_session_deleted` eventi) ile oturum sonlandırma anlık yansıtılır

---

## 8. Servis Bazlı Rol Dağılımı

| Mikro Servis | Client ID Prefix | ADMIN Rolü | Özel Roller |
|---|---|---|---|
| **Facility Server** | `facility_client_role` | `facility_client_role_admin` | classification, contact, structure, jointspace, zone, component, warehouse |
| **WorkOrder Server** | `workorder_client_role` | `workorder_client_role_admin` | workspace, classification, workflow, task, dmn, workspace_resource |
| **Users Server** | `facility_client_role` | `facility_client_role_admin` | user CRUD, group CRUD, role_view, workspace_user_admin |
| **Asset Server** | `facility_client_role` | `facility_client_role_admin` | classification, type, component, system, resource, block, consumption, mat_return, sat, service, spare |
| **Employee Server** | `employee_client_role` | `employee_client_role_admin` | workspace, classification, workflow, task, dmn, workspace_resource |
| **Warehouse Server** | `employee_client_role` | `employee_client_role_admin` | workspace, classification, workflow, task, dmn, workspace_resource |
| **SiteManagement Server** | `employee_client_role` | `employee_client_role_admin` | workspace, classification, workflow, task, dmn, workspace_resource |
| **Announcement Server** | `workorder_client_role` | `workorder_client_role_admin` | workspace, classification, workflow, task |
| **NotificationService** | `workorder_client_role` | `workorder_client_role_admin` | workspace, classification, workflow, task |
| **Minio Server** | `facility_client_role` | `facility_client_role_admin` | Sadece ADMIN ve USER |
| **WIntegration Server** | `facility_client_role` | `facility_client_role_admin` | classification, type, component, system, yys, WORKSPACE_ADMIN |

---

## 9. Yetki Akış Diyagramı

```
İstek Gelir
    │
    ▼
┌────────────────┐     Token yok/geçersiz
│  AuthGuard     │────────────────────────▶ 401 Unauthorized
│  (Global)      │
└───────┬────────┘
        │ Token geçerli
        ▼
┌────────────────┐     @Resource/@Scopes eşleşmez
│ ResourceGuard  │────────────────────────▶ 403 Forbidden
│  (Global)      │
└───────┬────────┘
        │ Kaynak erişimi OK (veya @Resource yok)
        ▼
┌────────────────┐     @Roles eşleşmez
│  RoleGuard     │────────────────────────▶ 403 Forbidden
│  (Global)      │
└───────┬────────┘
        │ Rol kontrolü OK (veya @Roles yok)
        ▼
┌────────────────────────────────────┐
│ Ek Kontroller (opsiyonel)          │
│                                    │
│ • @UseGuards(KeycloakRolesAndGuard)│──▶ 401 Unauthorized
│   + @CustomRoles(...)              │
│                                    │
│ • @UseGuards(GroupAdminGuard)      │──▶ 401 Unauthorized
│                                    │
│ • @UseInterceptors(CustomRole...)  │──▶ 403 Forbidden
│   + @RoleChecking(...)             │
│                                    │
│ • @Unprotected()                   │──▶ Guard'ları atla
└───────┬────────────────────────────┘
        │ Tüm kontroller geçti
        ▼
   Controller Method Çalışır
```

---

## 10. Dikkat Edilmesi Gerekenler & Notlar

### ⚠️ Tutarlılık Sorunları
1. **Client ID karışıklığı:** Bazı servisler `facility_client_role`, bazıları `workorder_client_role`, bazıları ise `employee_client_role` prefix'i kullanır. Keycloak'ta hangi client üzerinde rollerin tanımlı olduğu dikkatle kontrol edilmelidir.

2. **Yorum satırı roller:** `@RoleChecking` ve `@UseInterceptors(CustomRoleInterceptor)` kullanımlarının çoğu yorum satırında bırakılmış durumda. Bu, rollerin aktif olarak kontrol edilmediği anlamına gelebilir.

3. **TokenValidation.NONE:** Tüm servislerde token doğrulaması Keycloak sunucusuna sorulmadan yapılır. Token revocation (iptal) durumlarında gecikme yaşanabilir.

### 🔒 Güvenlik Katmanları Özeti

| Katman | Mekanizma | Konum | Hata Kodu |
|---|---|---|---|
| 1 | `AuthGuard` (token doğrulama) | Global | `401` |
| 2 | `ResourceGuard` (scope kontrolü) | Global | `403` |
| 3 | `RoleGuard` + `@Roles` | Global (dekoratör gereği) | `403` |
| 4 | `KeycloakRolesAndGuard/OrGuard` + `@CustomRoles` | Method seviyesi (UseGuards) | `401` |
| 5 | `CustomRoleInterceptor` + `@RoleChecking` | Method seviyesi (UseInterceptors) | `403` |
| 6 | `GroupAdminGuard` | Method seviyesi (UseGuards) | `401` |
| 7 | `@Unprotected` | Method/Controller seviyesi | — (bypass) |

### 📋 Rol Önbellek (Cache)
- `CustomRoleInterceptor` kullanıcı rollerini **Redis** üzerinde **300 saniye (5 dakika)** cache'ler
- Cache key → `userId` (Keycloak sub claim)
- Keycloak'ta rol değişikliği yapıldığında, kullanıcının 5 dakikaya kadar eski rollerle çalışması mümkündür

### 🌐 Frontend-Backend Uyumu
- Frontend `MenuRole` enum'u ve backend `CompositeRoles` enum'u birbiriyle uyumludur (aynı string değerler)
- `RoleAccessMap` sadece UI gösterimini kontrol eder; gerçek yetki kontrolü backend guard'ları tarafından yapılır
- Frontend'deki rol kontrolü **güvenlik değil, kullanıcı deneyimi** amaçlıdır
