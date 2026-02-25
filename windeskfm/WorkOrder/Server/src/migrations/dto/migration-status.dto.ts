import { MigrationRecord, MigrationStatus } from '../entities/migration-record.entity';

export class MigrationStatusDto {
  id: string;
  name: string;
  className: string;
  status: MigrationStatus;
  executedAt?: Date;
  completedAt?: Date;
  rolledBackAt?: Date;
  executionTimeMs?: number;
  errorMessage?: string;
  version: string;

  static fromRecord(record: MigrationRecord): MigrationStatusDto {
    const dto = new MigrationStatusDto();
    dto.id = record.id;
    dto.name = record.name;
    dto.className = record.className;
    dto.status = record.status;
    dto.executedAt = record.executedAt;
    dto.completedAt = record.completedAt;
    dto.rolledBackAt = record.rolledBackAt;
    dto.executionTimeMs = record.executionTimeMs;
    dto.errorMessage = record.errorMessage;
    dto.version = record.version;
    return dto;
  }
}

export class MigrationSummaryDto {
  totalMigrations: number;
  executedMigrations: number;
  pendingMigrations: number;
  failedMigrations: number;
  migrations: MigrationStatusDto[];

  constructor() {
    this.migrations = [];
  }
} 