import { SetMetadata } from '@nestjs/common';
import { MigrationMetadata } from '../interfaces/migration.interface';

export const MIGRATION_METADATA_KEY = 'migration';

/**
 * Decorator to mark a class as a migration
 */
export function Migration(metadata: MigrationMetadata) {
  return function (target: any) {
    SetMetadata(MIGRATION_METADATA_KEY, metadata)(target);
    return target;
  };
}

/**
 * Helper function to get migration metadata from a class
 */
export function getMigrationMetadata(target: any): MigrationMetadata | undefined {
  return Reflect.getMetadata(MIGRATION_METADATA_KEY, target);
} 