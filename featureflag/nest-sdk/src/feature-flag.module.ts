import { Module, DynamicModule } from "@nestjs/common";
import { FeatureFlagService } from "./feature-flag.service";
import { FeatureFlagController } from "./feature-flag.controller";
import { FeatureFlagModuleOptions } from "./feature-flag.config";
import Redis from "ioredis";

@Module({})
export class FeatureFlagModule {
  static forRoot(options: FeatureFlagModuleOptions): DynamicModule {
    const redisProvider = {
      provide: "REDIS_CLIENT",
      useFactory: () => new Redis(options.redisOptions),
    };

    const featureFlagOptionsProvider = {
      provide: "FEATURE_FLAG_OPTIONS",
      useValue: options,
    };

    return {
      module: FeatureFlagModule,
      providers: [
        redisProvider,
        featureFlagOptionsProvider,
        FeatureFlagService,
      ],
      controllers: [FeatureFlagController],
      exports: [FeatureFlagService],
    };
  }
}
