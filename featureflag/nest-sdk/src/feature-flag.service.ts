import { Inject, Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import axios from "axios";
import { FeatureFlagModuleOptions } from "./feature-flag.config";

@Injectable()
export class FeatureFlagService implements OnModuleInit {
  private readonly logger = new Logger(FeatureFlagService.name);
  private cachePrefix = "featureflags";

  constructor(
    @Inject("REDIS_CLIENT") private readonly redisClient: any,
    @Inject("FEATURE_FLAG_OPTIONS")
    private readonly options: FeatureFlagModuleOptions
  ) {}

  async onModuleInit() {
    // Do an initial sync of feature flags on module startup
    await this.syncFlags();
  }

  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCron() {
    await this.syncFlags();
  }

  async syncFlags(): Promise<void> {
    this.logger.log("Syncing feature flags...");
    try {
      const appId = await this.getApplicationId(this.options.applicationName);
      if (!appId) {
        this.logger.error("Application not found");
        return;
      }

      if (this.options.defaultCustomerInstance) {
        // Single-tenant mode
        const customer = await this.getCustomerInstanceByAppAndName(
          appId,
          this.options.defaultCustomerInstance
        );
        if (!customer) {
          this.logger.error("Customer instance not found");
          return;
        }
        const flags = await this.getFlagsForCustomer(customer.id,this.options.stageName);
        // Use the stage value from module configuration.
        const key = this.getCacheKey(
          this.options.defaultCustomerInstance,
          this.options.stageName
        );
        await this.redisClient.set(key, JSON.stringify(flags));
      } else {
        // Multi-tenant mode
        const customers = await this.getAllCustomerInstances(appId);
        for (const customer of customers) {
          const flags = await this.getFlagsForCustomer(customer.id,this.options.stageName);
          const key = this.getCacheKey(customer.name, this.options.stageName);
          await this.redisClient.set(key, JSON.stringify(flags));
        }
      }
      this.logger.log("Feature flags sync complete.");
    } catch (error) {
      this.logger.error("Error syncing feature flags", error);
    }
  }

  private getCacheKey(customerInstance: string, stageName: string): string {
    return `${this.cachePrefix}:${this.options.applicationName}:${customerInstance}:${stageName}`;
  }

  async isFeatureEnabled(
    featureKey: string,
    context?: { customerInstance?: string }
  ): Promise<boolean> {
    const customer =
      context?.customerInstance || this.options.defaultCustomerInstance;
    if (!customer) {
      throw new Error("Customer instance is required in multi-tenant mode");
    }
    const cacheKey = this.getCacheKey(customer, this.options.stageName);
    const cached = await this.redisClient.get(cacheKey);
    if (!cached) {
      await this.syncFlags();
      const newCache = await this.redisClient.get(cacheKey);
      if (!newCache) return false;
      return this.checkFlag(newCache, featureKey);
    }
    return this.checkFlag(cached, featureKey);
  }

  private checkFlag(cacheData: string, featureKey: string): boolean {
    try {
      const flags = JSON.parse(cacheData);
      return !!flags[featureKey];
    } catch (error) {
      return false;
    }
  }

  async forceRefresh(): Promise<void> {
    await this.syncFlags();
  }

  /**
   * Health check: verifies connectivity to both Redis and the GraphQL API.
   */
  async healthCheck(): Promise<{ redis: boolean; graphql: boolean }> {
    let redisHealthy = false;
    let graphqlHealthy = false;
    try {
      await this.redisClient.ping();
      redisHealthy = true;
    } catch (e) {
      redisHealthy = false;
    }
    try {
      const response = await axios.post(this.options.graphqlEndpoint, {
        query: "{ __typename }",
      });
      graphqlHealthy = response.status === 200;
    } catch (e) {
      graphqlHealthy = false;
    }
    return { redis: redisHealthy, graphql: graphqlHealthy };
  }

  /**
   * Retrieves the cached feature flag values for a given customer instance and stage.
   */
  async getCachedFlags(
    customerInstance: string,
    stageName: string
  ): Promise<any> {
    const key = this.getCacheKey(customerInstance, stageName);
    const data = await this.redisClient.get(key);
    return data ? JSON.parse(data) : null;
  }

  // ------------------------------
  // Helpers to call the GraphQL API.
  // ------------------------------

  /**
   * Retrieves the application ID by looking up an application by name.
   *
   * Note: The provided GraphQL SDL does not support filtering applications
   * directly by name (the ApplicationCondition only accepts an "id").
   * As a workaround, we query a fixed number of applications and then select
   * the one with the matching name.
   */
  async getApplicationId(appName: string): Promise<number | null> {
    const query = `
      query ($first: Int!) {
        applications(first: $first) {
          nodes {
            id
            name
          }
        }
      }
    `;
    // Adjust the number as needed depending on the expected number of applications.
    const response = await axios.post(this.options.graphqlEndpoint, {
      query,
      variables: { first: 100 },
    });
    const apps = response.data.data.applications.nodes;
    const app = apps.find((app: any) => app.name === appName);
    return app ? app.id : null;
  }

  async getCustomerInstanceByAppAndName(
    appId: number,
    customerName: string
  ): Promise<any> {
    const query = `
      query ($appId: Int!, $name: String!) {
        customerInstanceByAppIdAndName(appId: $appId, name: $name) {
          id
          name
        }
      }
    `;
    const response = await axios.post(this.options.graphqlEndpoint, {
      query,
      variables: { appId, name: customerName },
    });
    return response.data.data.customerInstanceByAppIdAndName;
  }

  async getAllCustomerInstances(appId: number): Promise<any[]> {
    const query = `
      query ($appId: Int!) {
        applications(condition: { id: $appId }) {
          nodes {
            customerInstancesByAppId {
              nodes {
                id
                name
              }
            }
          }
        }
      }
    `;
    const response = await axios.post(this.options.graphqlEndpoint, {
      query,
      variables: { appId },
    });
    if (
      response.data.data.applications.nodes &&
      response.data.data.applications.nodes.length > 0
    ) {
      return response.data.data.applications.nodes[0].customerInstancesByAppId
        .nodes;
    }
    return [];
  }

  async getFlagsForCustomer(customerInstanceId: number,stageName:string): Promise<any> {
    const query = `
      query ($customerInstanceId: Int) {
        getCustomerInstanceFeatureFlagsValues(customerInstanceId: $customerInstanceId) {
          nodes {
            featureFlagName
            isEnabled
            stageName
          }
        }
      }
    `;
    const response = await axios.post(this.options.graphqlEndpoint, {
      query,
      variables: { customerInstanceId },
    });
    const flagsArray =
      response.data.data.getCustomerInstanceFeatureFlagsValues.nodes;
    // Transform the array into a key-value mapping.
    const flags: Record<string, boolean> = {};
    for (const flag of flagsArray.filter((flag: any) => flag.stageName === stageName)) {
      flags[flag.featureFlagName] = flag.isEnabled;
    }
    return flags;
  }
}
