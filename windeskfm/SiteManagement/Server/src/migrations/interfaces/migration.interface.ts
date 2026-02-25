export interface IMigration {
  /**
   * Execute the migration
   */
  up(): Promise<void>;

  /**
   * Rollback the migration
   */
  down(): Promise<void>;
}

export interface MigrationMetadata {
  id: string;
  name: string;
  description?: string;
  timestamp: string;
} 