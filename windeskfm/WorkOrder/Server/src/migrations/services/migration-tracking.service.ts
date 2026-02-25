import { Injectable, Logger } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { MigrationRecord, MigrationStatus } from '../entities/migration-record.entity';
import { MigrationIntegrityException } from '../exceptions/migration.exception';
import * as crypto from 'crypto';
import * as fs from 'fs';

@Injectable()
export class MigrationTrackingService {
  private readonly logger = new Logger(MigrationTrackingService.name);

  constructor(private readonly neo4jService: Neo4jService) {}

  async initializeMigrationTracking(): Promise<void> {
    this.logger.log('Initializing migration tracking system...');
    
    // Migration tracking için gerekli constraints ve indexes
    const queries = [
      `CREATE CONSTRAINT migration_id_unique IF NOT EXISTS FOR (m:Migration) REQUIRE m.id IS UNIQUE`,
      `CREATE INDEX migration_status_index IF NOT EXISTS FOR (m:Migration) ON (m.status)`,
      `CREATE INDEX migration_executed_at_index IF NOT EXISTS FOR (m:Migration) ON (m.executedAt)`
    ];

    for (const query of queries) {
      try {
        await this.neo4jService.write(query);
      } catch (error) {
        // Index/constraint zaten varsa hata almayı ignore et
        if (!error.message.includes('already exists') && !error.message.includes('equivalent')) {
          this.logger.error(`Failed to create constraint/index: ${error.message}`);
          throw error;
        }
      }
    }

    this.logger.log('Migration tracking system initialized successfully');
  }

  async isMigrationExecuted(migrationId: string): Promise<boolean> {
    const query = `
      MATCH (m:Migration {id: $id, status: 'COMPLETED'})
      RETURN count(m) > 0 as executed
    `;
    
    const result = await this.neo4jService.read(query, { id: migrationId });
    return result.records[0]?.get('executed') || false;
  }

  async getAllExecutedMigrations(): Promise<string[]> {

    // GET COMPLETED AND ROLLED BACK MIGRATIONS
    const query = `
      MATCH (m:Migration)
      WHERE m.status = 'COMPLETED' OR m.status = 'ROLLED_BACK'
      RETURN m.id as id
      ORDER BY m.executedAt ASC
    `;
    
    const result = await this.neo4jService.read(query);
    // check old migration nodes --- start
    const query2 = `
      MATCH (m:__Neo4jMigration)
      RETURN m.version as id
    `;
    const result2 = await this.neo4jService.read(query2);

    let oldMigrations = result2.records.map(record => record.get('id'));
    oldMigrations = oldMigrations.map(migration => Number(migration)).filter(migration => migration > 1).map(migration => migration - 1).map(migration => migration.toString().padStart(3, '0'));

    let allMigrations = [...result.records.map(record => record.get('id')), ...oldMigrations];
    
    // delete duplicate migrations
    allMigrations = allMigrations.filter((migration, index, self) => self.indexOf(migration) === index);
    // check old migration nodes --- end

    return allMigrations;
  }

  async getPendingMigrations(allMigrationIds: string[]): Promise<string[]> {
    const executedIds = await this.getAllExecutedMigrations();
    return allMigrationIds.filter(id => !executedIds.includes(id));
  }

  async startMigration(migrationId: string, name: string, className: string, checksum: string): Promise<void> {
    const query = `
      MERGE (m:Migration {id: $id})
      SET 
        m.name = $name,
        m.className = $className,
        m.status = 'RUNNING',
        m.executedAt = datetime(),
        m.checksum = $checksum,
        m.version = $version,
        m.updatedAt = datetime()
      RETURN m
    `;

    await this.neo4jService.write(query, {
      id: migrationId,
      name,
      className,
      checksum,
      version: process.env.npm_package_version || '1.0.0'
    });

    this.logger.log(`Migration started: ${migrationId} - ${name}`);
  }

  async completeMigration(migrationId: string, executionTimeMs: number): Promise<void> {
    const query = `
      MATCH (m:Migration {id: $id})
      SET 
        m.status = 'COMPLETED',
        m.completedAt = datetime(),
        m.executionTimeMs = $executionTimeMs,
        m.updatedAt = datetime()
      RETURN m
    `;

    await this.neo4jService.write(query, {
      id: migrationId,
      executionTimeMs
    });

    this.logger.log(`Migration completed: ${migrationId} (${executionTimeMs}ms)`);
  }

  async failMigration(migrationId: string, errorMessage: string, executionTimeMs: number): Promise<void> {
    const query = `
      MATCH (m:Migration {id: $id})
      SET 
        m.status = 'FAILED',
        m.errorMessage = $errorMessage,
        m.executionTimeMs = $executionTimeMs,
        m.completedAt = datetime(),
        m.updatedAt = datetime()
      RETURN m
    `;

    await this.neo4jService.write(query, {
      id: migrationId,
      errorMessage,
      executionTimeMs
    });

    this.logger.error(`Migration failed: ${migrationId} - ${errorMessage}`);
  }

  async rollbackMigration(migrationId: string): Promise<void> {
    const query = `
      MATCH (m:Migration {id: $id})
      SET 
        m.status = 'ROLLED_BACK',
        m.rolledBackAt = datetime(),
        m.updatedAt = datetime()
      RETURN m
    `;

    await this.neo4jService.write(query, { id: migrationId });
    this.logger.log(`Migration rolled back: ${migrationId}`);
  }

  async getMigrationStatus(): Promise<MigrationRecord[]> {
    const query = `
      MATCH (m:Migration)
      RETURN m
      ORDER BY m.id ASC
    `;

    const result = await this.neo4jService.read(query);
    return result.records.map(record => {
      const node = record.get('m');
      return {
        id: node.properties.id,
        name: node.properties.name,
        className: node.properties.className,
        status: node.properties.status as MigrationStatus,
        executedAt: node.properties.executedAt?.toStandardDate ? node.properties.executedAt.toStandardDate() : undefined,
        completedAt: node.properties.completedAt?.toStandardDate ? node.properties.completedAt.toStandardDate() : undefined,
        rolledBackAt: node.properties.rolledBackAt?.toStandardDate ? node.properties.rolledBackAt.toStandardDate() : undefined,
        executionTimeMs: node.properties.executionTimeMs?.toNumber ? node.properties.executionTimeMs.toNumber() : node.properties.executionTimeMs,
        errorMessage: node.properties.errorMessage,
        checksum: node.properties.checksum,
        version: node.properties.version
      };
    });
  }

  async validateMigrationIntegrity(migrationId: string, filePath: string): Promise<boolean> {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Migration file not found: ${filePath}`);
    }

    const currentChecksum = this.calculateFileChecksum(filePath);
    
    const query = `
      MATCH (m:Migration {id: $id, status: 'COMPLETED'})
      RETURN m.checksum as checksum
    `;

    const result = await this.neo4jService.read(query, { id: migrationId });
    if (result.records.length === 0) {
      return true; // Migration henüz çalışmamış
    }

    const storedChecksum = result.records[0].get('checksum');
    const isValid = currentChecksum === storedChecksum;
    
    if (!isValid) {
      this.logger.warn(`Migration integrity check failed for ${migrationId}`);
      throw new MigrationIntegrityException(migrationId);
    }

    return true;
  }

  calculateFileChecksum(filePath: string): string {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return crypto.createHash('sha256').update(fileContent).digest('hex');
  }
} 