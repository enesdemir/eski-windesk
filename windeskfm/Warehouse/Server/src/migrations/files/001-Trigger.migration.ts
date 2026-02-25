import { Injectable } from '@nestjs/common';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { Neo4jService } from 'sgnm-neo4j/dist';

@Injectable()
@Migration({
  id: '001',
  name: 'Trigger',
  description: 'Trigger',
  timestamp: '2025-07-09T12:07:46.458Z',
})
export class TriggerMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    console.log('🚀 001-Trigger Migration UP started...');
    // example
    // const model = this.ogmService.OGM.model(Neo4jLabelEnum.EXAMPLE) as ExampleModel;

    // await model.create({
    //   input: [{
    //     name: "EXAMPLE",
    //   }]
    // })

    // Neo4j requires each statement to be executed separately
    await this.neo4jService.write(`
      CALL apoc.trigger.add(
        'localdatetime_CREATE_NODE_trigger',
        '
        UNWIND $createdNodes AS node
        SET node.createdAt = localdatetime(),
            node.isDeleted = false
        ',
        {phase: 'before'}
      )
    `);

    await this.neo4jService.write(`
      CALL apoc.trigger.add(
        'localdatetime_UPDATE_NODE_PROP_trigger',
        '
        UNWIND keys($assignedNodeProperties) AS key
        UNWIND apoc.trigger.propertiesByKey($assignedNodeProperties, key) AS update
        WITH update.node AS node
        SET node.updatedAt = localdatetime()
        ',
        {phase: 'before'}
      )
    `);
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;
  }
}
