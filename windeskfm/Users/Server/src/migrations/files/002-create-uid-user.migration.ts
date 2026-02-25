import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '002',
  name: 'create_uid_user',
  description: 'Create_uid_user',
  timestamp: '2025-07-09T11:03:15.327Z'
})
export class CreateUidUserMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:User) 
      WHERE n.uid IS NULL
      SET n.uid = apoc.create.uuid()
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:User) 
      WHERE n.uid IS NOT NULL
      REMOVE n.uid
    `);
  }
} 