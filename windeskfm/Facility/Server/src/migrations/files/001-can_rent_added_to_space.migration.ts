import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '001',
  name: 'can_rent_added_to_space',
  description: 'Can_rent_added_to_space',
  timestamp: '2025-07-09T10:55:15.327Z'
})
export class CanRentAddedToSpaceMigration implements IMigration {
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
      // Step 1: Generate UUID and match nodes
CALL {
  RETURN apoc.create.uuid() AS uuid
}
WITH uuid

MATCH (n:FacilityTypes_tr)-[:PARENT_OF {isDeleted:false}]->(m_tr:FacilityType {nodeType:'Space'}) where NOT n.realm = 'Signum'
MATCH (n1:FacilityTypes_en)-[:PARENT_OF {isDeleted:false}]->(m_en:FacilityType {nodeType:'Space'})  where NOT n1.realm = 'Signum'

// Step 2: Find any existing 'Can Rent' property under each
OPTIONAL MATCH (m_tr)-[:PARENT_OF {isDeleted:false}]->(m_prop_tr:FacilityTypeProperty {placeHolder:'Can Rent'})
OPTIONAL MATCH (m_en)-[:PARENT_OF {isDeleted:false}]->(m_prop_en:FacilityTypeProperty {placeHolder:'Can Rent'})

WITH uuid, m_tr, m_en, m_prop_tr, m_prop_en

// Step 3: Create new node if neither exists
WHERE m_prop_tr IS NULL AND m_prop_en IS NULL
  CREATE (z:FacilityTypeProperty {
    key: uuid,
    label: 'can Rent',
    placeHolder: 'Can Rent',
    dataType: 'boolean',
    defaultValue: false,
    type: 'boolean',
    canDelete: true,
    canDisplay: true,
    isActive: true,
    isDeleted: false,
    options: [],
    rules: [],
    index: 17.0
  })

  MERGE (m_tr)-[:PARENT_OF {isDeleted:false}]->(z)
  MERGE (m_en)-[:PARENT_OF {isDeleted:false}]->(z)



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
      MATCH (n:FacilityTypeProperty)
      WHERE n.placeHolder = 'Can Rent'
      DELETE n
    `);
  }
}