import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '002',
  name: 'delete_space_usage_type_classification',
  description: 'Delete_space_usage_type_classification',
  timestamp: '2025-07-09T10:56:15.327Z'
})
export class DeleteSpaceUsageTypeClassificationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      WITH apoc.create.uuid() AS UID
      MATCH (m:SpaceUsageType) 
      DETACH DELETE m
    `);
  }

  async down(): Promise<void> {
    // Note: This migration deletes data, so rollback is not feasible
    // SpaceUsageType nodes cannot be restored without backup data
    throw new Error('Cannot rollback delete operation - data loss is irreversible');
  }
} 