import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '003',
  name: 'add_space_priority_to_types_and_classification',
  description: 'Add_space_priority_to_types_and_classification',
  timestamp: '2025-07-09T10:57:15.327Z'
})
export class AddSpacePriorityToTypesAndClassificationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      // Step 1: Generate UUID and match nodes
      CALL {
        RETURN apoc.create.uuid() AS uuid
      }
      WITH uuid

      MATCH (n:FacilityTypes_tr)-[:PARENT_OF {isDeleted:false}]->(m_tr:FacilityType {nodeType:'Space'}) where NOT n.realm = 'Signum'
      MATCH (n1:FacilityTypes_en)-[:PARENT_OF {isDeleted:false}]->(m_en:FacilityType {nodeType:'Space'}) where NOT n1.realm = 'Signum'

      // Step 2: Find any existing 'SpacePriority' property under each
      OPTIONAL MATCH (m_tr)-[:PARENT_OF {isDeleted:false}]->(m_prop_tr:FacilityTypeProperty {placeHolder:'SpacePriority'})
      OPTIONAL MATCH (m_en)-[:PARENT_OF {isDeleted:false}]->(m_prop_en:FacilityTypeProperty {placeHolder:'SpacePriority'})

      WITH uuid, m_tr, m_en, m_prop_tr, m_prop_en

      // Step 3: Create new node if neither exists
      WHERE m_prop_tr IS NULL AND m_prop_en IS NULL

        CREATE (z:FacilityTypeProperty {
          key: uuid,
          label: 'space Priority',
          placeHolder: 'SpacePriority',
          dataType: 'string',
          defaultValue: '',
          type: 'text',
          canDelete: true,
          canDisplay: true,
          isActive: true,
          isDeleted: false,
          options: [],
          rules: [],
          index: 20.0
        })

        MERGE (m_tr)-[:PARENT_OF {isDeleted:false}]->(z)
        MERGE (m_en)-[:PARENT_OF {isDeleted:false}]->(z)
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      // Find Space facility types (same as in up method)
      MATCH (n:FacilityTypes_tr)-[:PARENT_OF {isDeleted:false}]->(m_tr:FacilityType {nodeType:'Space'}) where NOT n.realm = 'Signum'
      MATCH (n1:FacilityTypes_en)-[:PARENT_OF {isDeleted:false}]->(m_en:FacilityType {nodeType:'Space'}) where NOT n1.realm = 'Signum'
      
      // Find the specific 'SpacePriority' property that has relationships to both
      MATCH (m_tr)-[:PARENT_OF {isDeleted:false}]->(prop:FacilityTypeProperty {placeHolder:'SpacePriority'})
      MATCH (m_en)-[:PARENT_OF {isDeleted:false}]->(prop)
      
      // Additional safety check: ensure it has the properties this migration sets
      WHERE prop.dataType = 'string' 
        AND prop.type = 'text' 
        AND prop.index = 20.0
        AND prop.label = 'space Priority'
      
      // Delete the property (relationships will be automatically deleted)
      DELETE prop
    `);
  }
} 