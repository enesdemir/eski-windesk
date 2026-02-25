import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MigrationsService } from './migrations.service';
import { MigrationSummaryDto } from './dto/migration-status.dto';
import { Roles } from 'nest-keycloak-connect';
import { CompositeRoles } from '../common/const/roles.enum';

@ApiTags('Migrations')
@ApiBearerAuth('JWT-auth')
@Controller('migrations')
export class MigrationsController {
  private readonly logger = new Logger(MigrationsController.name);

  constructor(private readonly migrationsService: MigrationsService) {}

  @Post('run')
  @Roles({ roles: [CompositeRoles.Admin] })
  async runMigrations(): Promise<MigrationSummaryDto> {
    try {
      this.logger.log('Starting migration execution via API');
      const result = await this.migrationsService.runMigrationsManually();
      this.logger.log(
        `Migration execution completed. Executed: ${result.executedMigrations}, Pending: ${result.pendingMigrations}`,
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Migration execution failed: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          message: 'Migration execution failed',
          error: error.message,
          migrationId: error.migrationId || null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('rollback/:id')
  @Roles({ roles: [CompositeRoles.Admin] })
  async rollbackMigration(
    @Param('id') migrationId: string,
    @Query('force') force: boolean = false,
  ) {
    try {
      this.logger.log(`Starting rollback for migration: ${migrationId}`);
      const result = await this.migrationsService.rollbackMigration(
        migrationId,
        force,
      );
      this.logger.log(`Rollback completed for migration: ${migrationId}`);
      return result;
    } catch (error) {
      this.logger.error(
        `Rollback failed for migration ${migrationId}: ${error.message}`,
        error.stack,
      );

      if (error.name === 'MigrationNotExecutedException') {
        throw new HttpException(
          {
            message: 'Migration has not been executed yet',
            error: error.message,
            migrationId: error.migrationId,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      throw new HttpException(
        {
          message: 'Rollback failed',
          error: error.message,
          migrationId: error.migrationId || migrationId,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('status')
  @Roles({ roles: [CompositeRoles.Admin] })
  async getMigrationStatus(): Promise<MigrationSummaryDto> {
    try {
      return await this.migrationsService.getMigrationSummary();
    } catch (error) {
      this.logger.error(
        `Failed to get migration status: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          message: 'Failed to retrieve migration status',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('health')
  @Roles({ roles: [CompositeRoles.Admin] })
  async healthCheck() {
    try {
      // Basic health checks
      const status = await this.migrationsService.getMigrationSummary();

      return {
        status: 'healthy',
        message: 'Migration system is operational',
        totalMigrations: status.totalMigrations,
        executedMigrations: status.executedMigrations,
        pendingMigrations: status.pendingMigrations,
        failedMigrations: status.failedMigrations,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(
        `Migration system health check failed: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          status: 'unhealthy',
          message: 'Migration system is not operational',
          error: error.message,
          timestamp: new Date().toISOString(),
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  @Get('details/:id')
  @Roles({ roles: [CompositeRoles.Admin] })
  async getMigrationDetails(@Param('id') migrationId: string) {
    try {
      const status = await this.migrationsService.getMigrationSummary();
      const migration = status.migrations.find((m) => m.id === migrationId);

      if (!migration) {
        throw new HttpException(
          {
            message: `Migration ${migrationId} not found`,
            migrationId,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      return {
        migration,
        debug: {
          currentTime: new Date().toISOString(),
          totalMigrations: status.totalMigrations,
          executedMigrations: status.executedMigrations,
          pendingMigrations: status.pendingMigrations,
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to get migration details for ${migrationId}: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          message: 'Failed to retrieve migration details',
          error: error.message,
          migrationId,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
