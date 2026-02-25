import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class RollbackMigrationDto {
  @IsString()
  @IsNotEmpty()
  migrationId: string;

  @IsOptional()
  @IsBoolean()
  force?: boolean = false;
}

export class RollbackResultDto {
  success: boolean;
  migrationId: string;
  message: string;
  executionTimeMs?: number;
} 