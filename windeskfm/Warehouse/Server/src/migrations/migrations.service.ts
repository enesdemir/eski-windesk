import { Injectable, Logger, Type } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { MigrationTrackingService } from './services/migration-tracking.service';
import { IMigration } from './interfaces/migration.interface';
import { getMigrationMetadata } from './decorators/migration.decorator';
import {
  MigrationStatusDto,
  MigrationSummaryDto,
} from './dto/migration-status.dto';
import { RollbackResultDto } from './dto/rollback.dto';
import {
  MigrationExecutionException,
  MigrationRollbackException,
  MigrationNotExecutedException,
} from './exceptions/migration.exception';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class MigrationsService {
  private readonly logger = new Logger(MigrationsService.name);
  private migrationClasses: Type<IMigration>[] = [];
  public migrationInstances: Map<Type<IMigration>, IMigration> = new Map();

  constructor(
    private readonly moduleRef: ModuleRef,
    private readonly trackingService: MigrationTrackingService,
  ) {}

  /**
   * Register migration classes
   */
  registerMigrations(migrationClasses: Type<IMigration>[]): void {
    this.migrationClasses = migrationClasses;
    this.logger.log(`Registered ${migrationClasses.length} migration classes`);
  }

  /**
   * Run all pending migrations
   */
  async runMigrations(
    isAutoRun: boolean = false,
  ): Promise<MigrationSummaryDto> {
    try {
      await this.trackingService.initializeMigrationTracking();

      const allMigrationIds = this.extractMigrationIds();
      console.log('📋 All migration IDs:', allMigrationIds);

      const pendingMigrations = await this.trackingService.getPendingMigrations(
        allMigrationIds,
      );
      console.log('⏳ Pending migrations:', pendingMigrations);

      if (pendingMigrations.length === 0) {
        console.log(
          '✅ No pending migrations - all already executed or rolled back',
        );
        if (!isAutoRun) {
          this.logger.log('No pending migrations found.');
        }
        return this.getMigrationSummary();
      }

      const logPrefix = isAutoRun ? '[AUTO-RUN]' : '';
      this.logger.log(
        `${logPrefix} Found ${
          pendingMigrations.length
        } pending migrations: ${pendingMigrations.join(', ')}`,
      );

      let executedCount = 0;
      const startTime = Date.now();

      for (const migrationId of pendingMigrations.sort()) {
        try {
          await this.executeSingleMigration(migrationId, isAutoRun);
          executedCount++;
        } catch (error) {
          this.logger.error(
            `${logPrefix} Migration execution stopped at ${migrationId} due to error: ${error.message}`,
          );

          // For auto-run, we might want to continue with other migrations or stop completely
          // For now, we stop on first error
          throw error;
        }
      }

      const totalTime = Date.now() - startTime;
      this.logger.log(
        `${logPrefix} Successfully executed ${executedCount} migrations in ${totalTime}ms`,
      );

      return this.getMigrationSummary();
    } catch (error) {
      if (isAutoRun) {
        this.logger.error(
          `[AUTO-RUN] Failed to execute migrations: ${error.message}`,
        );
      }
      throw error;
    }
  }

  /**
   * Execute a single migration
   */
  private async executeSingleMigration(
    migrationId: string,
    isAutoRun: boolean = false,
  ): Promise<void> {
    const MigrationClass = this.findMigrationClass(migrationId);
    if (!MigrationClass) {
      throw new Error(`Migration class not found for ID: ${migrationId}`);
    }

    // Get migration instance from our map or try DI
    let migration: IMigration;
    if (this.migrationInstances.has(MigrationClass)) {
      migration = this.migrationInstances.get(MigrationClass);
    } else {
      try {
        migration = this.moduleRef.get<IMigration>(MigrationClass, {
          strict: false,
        });
      } catch (error) {
        throw new Error(
          `Could not get migration instance for ${MigrationClass.name}: ${error.message}`,
        );
      }
    }

    const migrationMetadata = getMigrationMetadata(MigrationClass);
    const filePath = this.getMigrationFilePath(migrationId);

    // Integrity check
    const checksum = this.trackingService.calculateFileChecksum(filePath);
    await this.trackingService.validateMigrationIntegrity(
      migrationId,
      filePath,
    );

    const startTime = Date.now();
    const logPrefix = isAutoRun ? '[AUTO-RUN]' : '';

    try {
      this.logger.log(
        `${logPrefix} Starting migration: ${migrationId} - ${migrationMetadata.name}`,
      );

      await this.trackingService.startMigration(
        migrationId,
        migrationMetadata.name,
        MigrationClass.name,
        checksum,
      );

      // Execute migration
      await migration.up();

      const executionTime = Date.now() - startTime;
      await this.trackingService.completeMigration(migrationId, executionTime);

      this.logger.log(
        `${logPrefix} ✅ Migration completed: ${migrationId} (${executionTime}ms)`,
      );
    } catch (error) {
      const executionTime = Date.now() - startTime;
      await this.trackingService.failMigration(
        migrationId,
        error.message,
        executionTime,
      );

      this.logger.error(
        `${logPrefix} ❌ Migration failed: ${migrationId} - ${error.message}`,
      );
      throw new MigrationExecutionException(error.message, migrationId, error);
    }
  }

  /**
   * Run migrations manually (for CLI/API usage)
   */
  async runMigrationsManually(): Promise<MigrationSummaryDto> {
    return this.runMigrations(false);
  }

  /**
   * Rollback a specific migration
   */
  async rollbackMigration(
    migrationId: string,
    force: boolean = false,
  ): Promise<RollbackResultDto> {
    try {
      // Check migration status more defensively
      const migrationStatus = await this.trackingService.getMigrationStatus();
      const migrationRecord = migrationStatus.find((m) => m.id === migrationId);

      const isExecuted = migrationRecord?.status === 'COMPLETED';
      const isAlreadyRolledBack = migrationRecord?.status === 'ROLLED_BACK';

      if (isAlreadyRolledBack && !force) {
        this.logger.warn(`Migration ${migrationId} is already rolled back`);
        return {
          success: true,
          migrationId,
          message: `Migration ${migrationId} was already rolled back`,
          executionTimeMs: 0,
        };
      }

      if (!isExecuted && !force) {
        throw new MigrationNotExecutedException(migrationId);
      }

      const MigrationClass = this.findMigrationClass(migrationId);
      if (!MigrationClass) {
        throw new Error(`Migration class not found for ID: ${migrationId}`);
      }

      // Get migration instance from our map or try DI
      let migration: IMigration;
      if (this.migrationInstances.has(MigrationClass)) {
        migration = this.migrationInstances.get(MigrationClass);
      } else {
        try {
          migration = this.moduleRef.get<IMigration>(MigrationClass, {
            strict: false,
          });
        } catch (error) {
          throw new Error(
            `Could not get migration instance for ${MigrationClass.name}: ${error.message}`,
          );
        }
      }

      const migrationMetadata = getMigrationMetadata(MigrationClass);
      const startTime = Date.now();

      try {
        this.logger.log(
          `Starting rollback: ${migrationId} - ${migrationMetadata.name}`,
        );

        // Execute the rollback
        await migration.down();
        this.logger.log(
          `Migration down() completed successfully for: ${migrationId}`,
        );

        // Update tracking
        await this.trackingService.rollbackMigration(migrationId);
        this.logger.log(
          `Migration tracking updated successfully for: ${migrationId}`,
        );

        const executionTime = Date.now() - startTime;

        this.logger.log(
          `✅ Rollback completed: ${migrationId} (${executionTime}ms)`,
        );

        return {
          success: true,
          migrationId,
          message: `Migration ${migrationId} rolled back successfully`,
          executionTimeMs: executionTime,
        };
      } catch (error) {
        const executionTime = Date.now() - startTime;
        this.logger.error(
          `❌ Rollback failed during execution: ${migrationId} - ${error.message}`,
        );

        throw new MigrationRollbackException(error.message, migrationId, error);
      }
    } catch (error) {
      this.logger.error(
        `❌ Rollback failed for migration ${migrationId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Get migration status summary
   */
  async getMigrationSummary(): Promise<MigrationSummaryDto> {
    const records = await this.trackingService.getMigrationStatus();
    const allMigrationIds = this.extractMigrationIds();

    const summary = new MigrationSummaryDto();
    summary.totalMigrations = allMigrationIds.length;
    summary.executedMigrations = records.filter(
      (r) => r.status === 'COMPLETED',
    ).length;
    summary.pendingMigrations =
      allMigrationIds.length - summary.executedMigrations;
    summary.failedMigrations = records.filter(
      (r) => r.status === 'FAILED',
    ).length;
    summary.migrations = records.map((r) => MigrationStatusDto.fromRecord(r));

    // Add pending migrations that are not in records yet
    const recordIds = records.map((r) => r.id);
    const pendingIds = allMigrationIds.filter((id) => !recordIds.includes(id));

    for (const pendingId of pendingIds) {
      const MigrationClass = this.findMigrationClass(pendingId);
      const metadata = getMigrationMetadata(MigrationClass);

      const dto = new MigrationStatusDto();
      dto.id = pendingId;
      dto.name = metadata.name;
      dto.className = MigrationClass.name;
      dto.status = 'PENDING' as any;
      dto.version = 'N/A';

      summary.migrations.push(dto);
    }

    // Sort by migration ID
    summary.migrations.sort((a, b) => a.id.localeCompare(b.id));

    return summary;
  }

  /**
   * Get detailed migration status
   */
  async getDetailedMigrationStatus(): Promise<MigrationStatusDto[]> {
    const summary = await this.getMigrationSummary();
    return summary.migrations;
  }

  /**
   * Check if there are pending migrations
   */
  async hasPendingMigrations(): Promise<boolean> {
    const allMigrationIds = this.extractMigrationIds();
    const pendingMigrations = await this.trackingService.getPendingMigrations(
      allMigrationIds,
    );
    return pendingMigrations.length > 0;
  }

  // Helper methods
  private extractMigrationIds(): string[] {
    return this.migrationClasses
      .map((MigrationClass) => {
        const metadata = getMigrationMetadata(MigrationClass);
        return metadata.id;
      })
      .sort();
  }

  private findMigrationClass(
    migrationId: string,
  ): Type<IMigration> | undefined {
    return this.migrationClasses.find((MigrationClass) => {
      const metadata = getMigrationMetadata(MigrationClass);
      return metadata.id === migrationId;
    });
  }

  private getMigrationFilePath(migrationId: string): string {
    const migrationsDir = path.join(
      process.cwd(),
      'src',
      'migrations',
      'files',
    );

    // Find the actual file
    const files = fs.readdirSync(migrationsDir);
    const fileName = files.find(
      (file) =>
        file.startsWith(`${migrationId.padStart(3, '0')}-`) &&
        file.endsWith('.migration.ts'),
    );

    if (!fileName) {
      throw new Error(`Migration file not found for ID: ${migrationId}`);
    }

    return path.join(migrationsDir, fileName);
  }
}
