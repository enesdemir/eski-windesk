

# Signum Feature Flag SDK for NestJS

A **Feature Flag SDK for NestJS** with **Redis caching** and **GraphQL integration**. This SDK simplifies feature flag management for NestJS applications in **single-tenant** and **multi-tenant** environments. It supports both on-premises and cloud-based deployments.

With this SDK, you can:
- **Cache feature flags** in Redis for faster access.
- **Synchronize feature flags** from your GraphQL API every minute.
- **Easily check feature flag values** with a simple API.
- **Expose REST endpoints** for health checks and cache management.

## Features
- Works with **GraphQL APIs** for feature flag synchronization.
- **Redis-based caching** for efficient feature flag lookups.
- Supports both **single-tenant** and **multi-tenant** environments.
- **Automatic sync** every minute to keep feature flags up-to-date.
- Exposes **REST endpoints** for health checks and cache inspection.

---

## Installation

### 1. Install the package
```bash
npm install @signumtte/flag-sdk
```

### 2. Install required peer dependencies
```bash
npm install @nestjs/schedule ioredis axios
```

---

## Usage

### 1. Import the Module
You need to import and configure the `FeatureFlagModule` in your `AppModule`. Use the `forRoot` method to pass configuration options.

```typescript
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { FeatureFlagModule } from 'my-feature-flag-sdk';

@Module({
  imports: [
    ScheduleModule.forRoot(), // Enables cron jobs for automatic synchronization
    FeatureFlagModule.forRoot({
      graphqlEndpoint: 'https://your.graphql.api/endpoint', // Your GraphQL API endpoint
      redisOptions: { host: 'localhost', port: 6379 },      // Redis configuration
      applicationName: 'MY_APP',                            // Application name for feature flags
      stageName: 'PROD',                                    // Global stage configuration
      defaultCustomerInstance: 'single-tenant-customer',    // Optional for single-tenant mode
    }),
  ],
})
export class AppModule {}
```

### 2. Check Feature Flags in Your Service
Inject the `FeatureFlagService` into your service and call the `isFeatureEnabled` method to check if a feature is enabled.

```typescript
import { Injectable } from '@nestjs/common';
import { FeatureFlagService } from 'my-feature-flag-sdk';

@Injectable()
export class SomeService {
  constructor(private readonly featureFlagService: FeatureFlagService) {}

  async someMethod(request: any) {
    const hasFeature = await this.featureFlagService.isFeatureEnabled('NEW_DASHBOARD', {
      customerInstance: request.tenantName, // Use tenant name for multi-tenant mode
      stageName: 'PROD',                    // Specify the application stage (e.g., DEV, PROD)
    });

    if (hasFeature) {
      // Show the new dashboard
    } else {
      // Show the legacy dashboard
    }
  }
}
```

### 3. Exposed REST Endpoints
The `FeatureFlagController` provides the following REST endpoints:

| Endpoint                | Method | Description                                                                 |
|-------------------------|--------|-----------------------------------------------------------------------------|
| `/feature-flags/health` | GET    | Checks the health of Redis and the GraphQL service.                          |
| `/feature-flags/cache`  | GET    | Retrieves cached feature flags for a specific customer and stage.            |
| `/feature-flags/force-refresh` | POST   | Forces an immediate synchronization of feature flags from the GraphQL API. |

#### Example: Retrieve Cached Flags
```
GET /feature-flags/cache?customerInstance=customer123&stageName=PROD
```

Response:
```json
{
  "NEW_DASHBOARD": true,
  "BETA_FEATURE": false
}
```

---

## Configuration Options
The `forRoot` method accepts the following configuration options:

| Option                  | Type     | Description                                                                                  |
|-------------------------|----------|----------------------------------------------------------------------------------------------|
| `graphqlEndpoint`        | `string` | The URL of your GraphQL API endpoint.                                                        |
| `redisOptions`           | `object` | Redis client configuration (e.g., `{ host: 'localhost', port: 6379 }`).                      |
| `applicationName`        | `string` | The name of your application (mandatory).                                                    |
| `defaultCustomerInstance`| `string` | Optional. Used for single-tenant mode to specify the default customer instance for sync.      |

---

## How It Works
1. **Initial Sync**: The module performs an initial sync of feature flags when the application starts.
2. **Automatic Sync**: A cron job runs every minute to fetch the latest feature flags from the GraphQL API and cache them in Redis.
3. **Feature Flag Check**: The `isFeatureEnabled` method looks up the feature flag in Redis and returns whether it’s enabled.
4. **Fallback**: If the feature flag is not found in the cache, it triggers a force refresh.

---

## Multi-Tenant vs Single-Tenant
- **Single-Tenant Mode**: Specify `defaultCustomerInstance` in the configuration. The module only syncs feature flags for that customer instance.
- **Multi-Tenant Mode**: Omit `defaultCustomerInstance`. The module syncs feature flags for all customer instances in your application.

---

## Health Check and Monitoring
The `/feature-flags/health` endpoint checks the health of both Redis and the GraphQL API. Use this for monitoring and ensuring your services are available.

---

## Error Handling and Logging
- Errors during the sync process are logged using the NestJS `Logger`.
- If a feature flag is not found in the cache, the service triggers a force refresh and tries again.


## Development
### Build the Project
```bash
npm run build
```

### Publish to NPM
```bash
npm login
npm publish
```
