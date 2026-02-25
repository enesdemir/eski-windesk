import { Injectable } from '@nestjs/common';
import { Neo4jService } from 'sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '003',
  name: 'adduid_to_all_nodes_trigger',
  description: 'Adduid_to_all_nodes_trigger',
  timestamp: '2025-09-11T07:35:34.512Z'
})
export class AdduidToAllNodesTriggerMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      CALL apoc.trigger.add( 'add_labels_uid_id', 'UNWIND $createdNodes AS n
WITH n
WHERE NOT "__Neo4jMigrationsLock" IN labels(n)
AND NOT exists(n.uid)
SET n.uid = apoc.create.uuid(), n.labels = labels(n)', {phase: "afterAsync"} )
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