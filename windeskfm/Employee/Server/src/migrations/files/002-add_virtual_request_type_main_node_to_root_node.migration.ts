import { Injectable } from '@nestjs/common';
import { Neo4jService } from 'sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '002',
  name: 'Add_virtual_request_type_main_node_to_root_node',
  description: 'Add_virtual_request_type_main_node_to_root_node',
  timestamp: '2025-07-09T09:56:21.028Z'
})
export class AddVirtualRequestTypeMainNodeToRootNodeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) { }

  async up(): Promise<void> {
    // example
    // const model = this.ogmService.OGM.model(Neo4jLabelEnum.EXAMPLE) as ExampleModel;

    // await model.create({
    //   input: [{
    //     name: "EXAMPLE",
    //   }]
    // })
    await this.neo4jService.write(`
      WITH apoc.create.uuid() AS UID1, apoc.create.uuid() AS UID2
MATCH(n1:Root {isDeleted:false } )
WHERE n1.realm <> 'Signum'

WITH n1, UID1, UID2
WHERE n1 IS NOT NULL

OPTIONAL MATCH(n1)-[:PARENT_OF {isDeleted:false}]->(k1:RequestTypeMain {isDeleted:false}) 
WITH n1, k1, UID1, UID2 
WHERE k1 IS NULL 

MERGE (new1:RequestTypeMain {
    key: UID1,
    uid: UID2,
    canDelete : false,
    isDeleted : false,
    createdAt:localdatetime(),
    updatedAt:localdatetime(),
    name: "Employee-RequestType",
    realm: n1.realm
})

MERGE (n1)-[rel1:PARENT_OF]->(new1)
SET rel1.isDeleted = false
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
      MATCH (n:RequestTypeMain)
      DELETE n
    `);
  }
}