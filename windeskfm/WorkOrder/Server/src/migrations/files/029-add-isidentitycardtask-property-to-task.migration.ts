import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '029',
  name: 'add isIdentityCardTask property to task',
  description: 'Add IsIdentityCardTask Property To Task',
  timestamp: '2026-01-22T08:38:15.027Z'
})
export class AddIsidentitycardtaskPropertyToTaskMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) { }

  async up(): Promise<void> {
    await this.neo4jService.write(`
     MATCH (n:Task) WHERE n.isIdentityCardTask IS NULL SET n.isIdentityCardTask = false
  `);
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;

    // await this.neo4jService.write(rollbackQuery);
  }
}