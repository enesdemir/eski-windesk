export interface FeatureFlagModuleOptions {
  /** The URL of the GraphQL API endpoint */
  graphqlEndpoint: string;
  /** Options to configure the Redis client (e.g. host, port, etc.) */
  redisOptions: any;
  /** The name of the application. This is mandatory. */
  applicationName: string;
  /**
   * The stage (e.g., "PROD", "DEV", etc.) to be used for lookups and caching.
   * By setting it here, you no longer need to pass it in every flag check.
   */
  stageName: string;
  /**
   * (Optional) If provided, the module will run in single-tenant mode and only sync
   * the provided customer instance’s feature flags.
   */
  defaultCustomerInstance?: string;
}
