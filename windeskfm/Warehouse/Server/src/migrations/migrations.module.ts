import {
  Module,
  DynamicModule,
  OnModuleInit,
  OnApplicationBootstrap,
  Logger,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { MigrationsService } from './migrations.service';
import { MigrationsController } from './migrations.controller';
import { MigrationTrackingService } from './services/migration-tracking.service';
import { Neo4jModule, Neo4jService } from 'sgnm-neo4j/dist';
import { ConfigService } from '@nestjs/config';
import { OgmModule } from '../ogm/ogm.module';
import { OgmService } from '../ogm/ogm.service';

export interface MigrationModuleOptions {
  autoRun?: boolean; // Default: true in development, false in production
  enableController?: boolean; // Default: true
}

@Module({})
export class MigrationsModule implements OnModuleInit, OnApplicationBootstrap {
  private readonly logger = new Logger(MigrationsModule.name);
  private static options: MigrationModuleOptions = {};

  static forRoot(options: MigrationModuleOptions = {}): DynamicModule {
    this.options = options;

    return {
      module: MigrationsModule,
      providers: [
        MigrationsService,
        MigrationTrackingService,
        {
          provide: 'MIGRATION_OPTIONS',
          useValue: options,
        },
      ],
      controllers:
        options.enableController !== false ? [MigrationsController] : [],
      exports: [MigrationsService, MigrationTrackingService],
      imports: [Neo4jModule, OgmModule],
    };
  }

  constructor(
    private readonly migrationsService: MigrationsService,
    private readonly configService: ConfigService,

    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {}

  async onModuleInit() {
    // Register migrations when module initializes
    try {
      // Import and register all migrations
      const { ALL_MIGRATIONS } = await import('./files');

      // Dynamically register migration providers
      for (const MigrationClass of ALL_MIGRATIONS || []) {
        try {
          // Create instance manually and register with DI
          const instance = new MigrationClass(
            this.neo4jService,
            this.ogmService,
          );
          // Store instance for later retrieval
          (this.migrationsService as any).migrationInstances =
            (this.migrationsService as any).migrationInstances || new Map();
          (this.migrationsService as any).migrationInstances.set(
            MigrationClass,
            instance,
          );
        } catch (error) {
          this.logger.error(
            `Failed to instantiate migration ${MigrationClass.name}: ${error.message}`,
          );
        }
      }

      this.migrationsService.registerMigrations(ALL_MIGRATIONS || []);
      this.logger.log(`Registered ${ALL_MIGRATIONS?.length || 0} migration(s)`);
    } catch (error) {
      // If no migrations exist yet, that's okay
      this.logger.log(
        'No migrations found to register (this is normal for a fresh setup)',
      );
    }
  }

  async onApplicationBootstrap() {
    const shouldAutoRun = this.shouldAutoRunMigrations();

    if (shouldAutoRun) {
      this.logger.log('🚀 Auto-running migrations on application startup...');

      try {
        const result = await this.migrationsService.runMigrations(true);

        if (result.pendingMigrations > 0) {
          this.logger.log(
            `✅ Successfully executed ${result.executedMigrations} migration(s) on startup`,
          );
        } else {
          this.logger.log('✅ All migrations are up to date');
        }

        if (result.failedMigrations > 0) {
          this.logger.warn(
            `⚠️  ${result.failedMigrations} migration(s) failed`,
          );
        }
      } catch (error) {
        this.logger.error(
          `❌ Failed to run migrations on startup: ${error.message}`,
          error.stack,
        );

        // Don't crash the application, just log the error
        // In some cases, you might want to crash the app if migrations fail
        // throw error;
      }
    } else {
      this.logger.log(
        'Auto-run migrations disabled. Use CLI or API to run migrations manually.',
      );
    }
  }

  private shouldAutoRunMigrations(): boolean {
    const options = MigrationsModule.options;

    // Check environment variable first
    const envAutoRun = this.configService.get('MIGRATION_AUTO_RUN');
    if (envAutoRun !== undefined) {
      return envAutoRun === 'true';
    }

    // Check module options
    if (options.autoRun !== undefined) {
      return options.autoRun;
    }

    return false;
  }
}
