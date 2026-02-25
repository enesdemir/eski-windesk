export class MigrationException extends Error {
  constructor(message: string, public readonly migrationId?: string) {
    super(message);
    this.name = 'MigrationException';
  }
}

export class MigrationExecutionException extends MigrationException {
  constructor(message: string, migrationId: string, public readonly originalError?: Error) {
    super(`Migration execution failed for ${migrationId}: ${message}`, migrationId);
    this.name = 'MigrationExecutionException';
  }
}

export class MigrationRollbackException extends MigrationException {
  constructor(message: string, migrationId: string, public readonly originalError?: Error) {
    super(`Migration rollback failed for ${migrationId}: ${message}`, migrationId);
    this.name = 'MigrationRollbackException';
  }
}

export class MigrationIntegrityException extends MigrationException {
  constructor(migrationId: string) {
    super(`Migration file has been modified after execution: ${migrationId}`, migrationId);
    this.name = 'MigrationIntegrityException';
  }
}

export class MigrationNotExecutedException extends MigrationException {
  constructor(migrationId: string) {
    super(`Migration ${migrationId} has not been executed yet`, migrationId);
    this.name = 'MigrationNotExecutedException';
  }
} 