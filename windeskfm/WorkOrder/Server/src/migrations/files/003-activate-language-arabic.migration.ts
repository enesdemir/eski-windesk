import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '003',
  name: 'ActivateLanguageArabic',
  description: 'Activate Arabic language by setting isDeleted to false',
  timestamp: '2025-07-09T12:09:00.000Z'
})
export class ActivateLanguageArabicMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      match(n:Languages)-[r:PARENT_OF]->(m:Lang:Ar) set r.isDeleted=false
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      match(n:Languages)-[r:PARENT_OF]->(m:Lang:Ar) set r.isDeleted=true
    `);
  }
} 