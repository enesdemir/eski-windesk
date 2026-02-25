import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '001',
  name: 'remove_duplicate_users',
  description: 'Remove_duplicate_users',
  timestamp: '2025-07-09T11:02:15.327Z'
})
export class RemoveDuplicateUsersMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (u:User)
      WITH u.referenceId AS referenceId, COLLECT(u) AS users
      WHERE SIZE(users) > 1
      FOREACH (n IN TAIL(users) | DETACH DELETE n)
    `);
  }

  async down(): Promise<void> {
    // Note: This migration removes duplicate data, so rollback is not feasible
    // Duplicate User nodes cannot be restored without backup data
    throw new Error('Cannot rollback duplicate removal operation - data loss is irreversible');
  }
} 