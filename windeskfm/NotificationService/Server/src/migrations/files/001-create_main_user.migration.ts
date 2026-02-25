import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '001',
  name: 'Create_main_user',
  description: 'Create_main_user',
  timestamp: '2025-07-09T11:18:30.784Z'
})
export class CreateMainUserMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    // example
    // const model = this.ogmService.OGM.model(Neo4jLabelEnum.EXAMPLE) as ExampleModel;

    // await model.create({
    //   input: [{
    //     name: "EXAMPLE",
    //   }]
    // })

    await this.neo4jService.write(`
      CREATE (n:VirtualUserMain {uid: apoc.create.uuid(), name: 'Virtual User Main'}); 
    `);
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;
    
    // await this.neo4jService.write(rollbackQuery);
    await this.neo4jService.write(`
      MATCH (n:VirtualUserMain)
      DELETE n
    `);
  }
}