import { Controller, Get, Post, Query } from "@nestjs/common";
import { FeatureFlagService } from "./feature-flag.service";

@Controller("feature-flags")
export class FeatureFlagController {
  constructor(private readonly featureFlagService: FeatureFlagService) {}

  @Get("health")
  async health() {
    return this.featureFlagService.healthCheck();
  }

  @Get("cache")
  async getCache(
    @Query("customerInstance") customerInstance: string,
    @Query("stageName") stageName: string
  ) {
    return this.featureFlagService.getCachedFlags(customerInstance, stageName);
  }

  @Post("force-refresh")
  async forceRefresh() {
    await this.featureFlagService.forceRefresh();
    return { message: "Force refresh triggered" };
  }
}
