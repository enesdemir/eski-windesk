import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '001',
  name: 'Task_priority_high',
  description: 'Task_priority_high',
  timestamp: '2025-07-09T12:07:46.458Z'
})
export class TaskPriorityHighMigration implements IMigration {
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
      match(n:TaskPriority) where n.code='Priority3' and n.language='tr' set n.name='Belirsiz Öncelik'
    `);
    
    await this.neo4jService.write(`
      match(n:TaskPriority) where n.code='Priority3' and n.language='en' set n.name='Uncertain Priority'
    `);
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;

    await this.neo4jService.write(`
      match(n:TaskPriority) where n.code='Priority3' and n.language='tr' set n.name=''
    `);
    
    await this.neo4jService.write(`
      match(n:TaskPriority) where n.code='Priority3' and n.language='en' set n.name=''
    `);
  }
}