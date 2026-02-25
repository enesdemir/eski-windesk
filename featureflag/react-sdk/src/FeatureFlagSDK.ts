// FeatureFlagSDK.ts
import axios from "axios";

export interface FeatureFlagSDKOptions {
  /** The URL of the GraphQL API endpoint */
  graphqlEndpoint: string;
  /** The name of the application (mandatory) */
  applicationName: string;
  /**
   * The stage (e.g., "PROD", "DEV", etc.) used for lookups and caching.
   */
  stageName: string;
  /**
   * (Optional) If provided, the SDK will run in single-tenant mode and only sync
   * the provided customer instance’s feature flags.
   */
  defaultCustomerInstance?: string;
  /**
   * (Optional) Interval (in milliseconds) to automatically sync feature flags.
   */
  autoSyncInterval?: number;
  /**
   * (Optional) A persistence provider to store cache data. For web, you might use localStorage.
   * For React Native, you could use AsyncStorage.
   */
  persistence?: PersistenceProvider;
}

/**
 * A persistence interface that abstracts getting and setting data.
 */
export interface PersistenceProvider {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/**
 * Default localStorage persistence implementation for web.
 */
export class LocalStoragePersistence implements PersistenceProvider {
  async getItem(key: string): Promise<string | null> {
    return Promise.resolve(localStorage.getItem(key));
  }
  async setItem(key: string, value: string): Promise<void> {
    localStorage.setItem(key, value);
    return Promise.resolve();
  }
}

/* For React Native, you can use AsyncStorage.
   Uncomment and adjust after installing @react-native-async-storage/async-storage.
   
import AsyncStorage from "@react-native-async-storage/async-storage";

export class AsyncStoragePersistence implements PersistenceProvider {
  async getItem(key: string): Promise<string | null> {
    return await AsyncStorage.getItem(key);
  }
  async setItem(key: string, value: string): Promise<void> {
    await AsyncStorage.setItem(key, value);
  }
}
*/

export class FeatureFlagSDK {
  private options: FeatureFlagSDKOptions;
  private cachePrefix = "featureflags";
  // In-memory cache, keyed by a combination of application, customer instance and stage.
  private cache: Record<string, any> = {};
  private autoSyncTimer?: ReturnType<typeof setInterval>;
  private persistence: PersistenceProvider | null;
  private version = 0;

  constructor(options: FeatureFlagSDKOptions) {
    this.options = options;
    // Use provided persistence or default to localStorage (if available)
    this.persistence =
      options.persistence || (typeof localStorage !== "undefined" ? new LocalStoragePersistence() : null);
    if (this.options.autoSyncInterval) {
      this.startAutoSync(this.options.autoSyncInterval);
    }
  }

  getCacheVersion() {
    return this.version;
  }

  /**
   * Starts an interval to automatically sync feature flags.
   */
  startAutoSync(interval: number) {
    this.autoSyncTimer = setInterval(() => {
      this.syncFlags().catch((err) =>
        console.error("Error during auto-sync of feature flags:", err)
      );
    }, interval);
  }

  /**
   * Stops the auto-sync timer.
   */
  stopAutoSync() {
    if (this.autoSyncTimer) {
      clearInterval(this.autoSyncTimer);
      this.autoSyncTimer = undefined;
    }
  }

  /**
   * Constructs a cache key based on the customer instance and stage.
   */
  private getCacheKey(customerInstance: string, stageName: string): string {
    return `${this.cachePrefix}:${this.options.applicationName}:${customerInstance}:${stageName}`;
  }

  /**
   * Syncs the feature flags from the GraphQL API and caches them.
   */
  async syncFlags(): Promise<void> {
    console.log("Syncing feature flags...");
    try {
      const appId = await this.getApplicationId(this.options.applicationName);
      if (!appId) {
        console.error("Application not found");
        return;
      }
      if (this.options.defaultCustomerInstance) {
        // Single-tenant mode.
        const customer = await this.getCustomerInstanceByAppAndName(
          appId,
          this.options.defaultCustomerInstance
        );
        console.log({customer}) // TODO remove this
        if (!customer) {
          console.error("Customer instance not found");
          return;
        }
        const flags = await this.getFlagsForCustomer(customer.id, this.options.stageName);
        const key = this.getCacheKey(this.options.defaultCustomerInstance, this.options.stageName);
        this.cache[key] = flags;
        if (this.persistence) {
          await this.persistence.setItem(key, JSON.stringify(flags));
        }
      } else {
        // Multi-tenant mode: sync flags for all customer instances.
        const customers = await this.getAllCustomerInstances(appId);
        for (const customer of customers) {
          const flags = await this.getFlagsForCustomer(customer.id, this.options.stageName);
          const key = this.getCacheKey(customer.name, this.options.stageName);
          this.cache[key] = flags;
          if (this.persistence) {
            await this.persistence.setItem(key, JSON.stringify(flags));
          }
        }
      }
      console.log("Feature flags sync complete.");
      this.version++; // bump version after sync
    } catch (error) {
      console.error("Error syncing feature flags:", error);
    }
  }

  /**
   * Determines if a feature is enabled for a given flag key and customer.
   * If no cache entry exists, it will try to retrieve persisted data, then sync flags if needed.
   */
  async isFeatureEnabled(
    featureKey: string,
    context?: { customerInstance?: string }
  ): Promise<boolean> {
    const customer = context?.customerInstance || this.options.defaultCustomerInstance;
    if (!customer) {
      throw new Error("Customer instance is required in multi-tenant mode");
    }
    const cacheKey = this.getCacheKey(customer, this.options.stageName);
    let flags = this.cache[cacheKey];
    console.log({cache:this.cache})
    // Attempt to load from persistence if not in in-memory cache.
    if (!flags && this.persistence) {
      const stored = await this.persistence.getItem(cacheKey);
      if (stored) {
        try {
          flags = JSON.parse(stored);
          this.cache[cacheKey] = flags;
        } catch (err) {
          flags = null;
        }
      }
    }
    if (!flags) {
      await this.syncFlags();
      flags = this.cache[cacheKey];
      if (!flags) return false;
    }
    return !!flags[featureKey];
  }

  /**
   * Force a refresh of the feature flags.
   */
  async forceRefresh(): Promise<void> {
    await this.syncFlags();
  }

  /**
   * Performs a basic health check on the GraphQL endpoint.
   */
  async healthCheck(): Promise<{ graphql: boolean }> {
    let graphqlHealthy = false;
    try {
      const response = await axios.post(this.options.graphqlEndpoint, {
        query: "{ __typename }",
      });
      graphqlHealthy = response.status === 200;
    } catch (e) {
      graphqlHealthy = false;
    }
    return { graphql: graphqlHealthy };
  }

  // ------------------------------
  // Helpers to call the GraphQL API.
  // ------------------------------

  private async getApplicationId(appName: string): Promise<number | null> {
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
    const response = await axios.post(this.options.graphqlEndpoint, {
      query,
      variables: { first: 100 },
    });
    const apps = response.data.data.applications.nodes;
    const app = apps.find((app: any) => app.name === appName);
    return app ? app.id : null;
  }

  private async getCustomerInstanceByAppAndName(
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
    console.log({response}) // TODO remove this

    return response.data.data.customerInstanceByAppIdAndName;
  }

  private async getAllCustomerInstances(appId: number): Promise<any[]> {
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
      return response.data.data.applications.nodes[0].customerInstancesByAppId.nodes;
    }
    return [];
  }

  private async getFlagsForCustomer(
    customerInstanceId: number,
    stageName: string
  ): Promise<any> {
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
    const flags: Record<string, boolean> = {};
    for (const flag of flagsArray.filter((flag: any) => flag.stageName === stageName)) {
      flags[flag.featureFlagName] = flag.isEnabled;
    }
    return flags;
  }
}
