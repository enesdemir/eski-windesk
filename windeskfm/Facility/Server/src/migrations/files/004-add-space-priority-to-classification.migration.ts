import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '004',
  name: 'add_space_priority_to_classification',
  description: 'Add_space_priority_to_classification',
  timestamp: '2025-07-09T10:58:15.327Z'
})
export class AddSpacePriorityToClassificationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      WITH apoc.create.uuid() AS uuid1, apoc.create.uuid() AS uuid2, apoc.create.uuid() AS uuid3, apoc.create.uuid() AS uuid4

      MATCH (class:Classification {isDeleted: false})  where NOT class.realm = 'Signum'
      OPTIONAL MATCH (class)-[:PARENT_OF {isDeleted: false}]
        ->(n_tr:SpacePriority_tr {isDeleted: false})
        
      WITH class, n_tr, uuid1, uuid2, uuid3, uuid4
      WHERE n_tr is null

        MERGE (z1:SpacePriority_tr {
          canCopied: true,
          canDelete: false,
          isActive: true,
          isDeleted: false,
          isRoot: true,
          language: "tr",
          name: "SpacePriorities",
          key:uuid1,
          uid:uuid2,
          tanent: class.tanent,
          realm: class.realm
        })

        MERGE (class)-[:PARENT_OF {isDeleted: false}]->(z1)

        WITH class, uuid3, uuid4
        OPTIONAL MATCH (class)-[:PARENT_OF {isDeleted: false}]
        ->(n_en:SpacePriority_en {isDeleted: false})

        WITH class, n_en, uuid3, uuid4

        WHERE n_en is null

        MERGE (z2:SpacePriority_en {
          canCopied: true,
          canDelete: false,
          isActive: true,
          isDeleted: false,
          isRoot: true,
          language: "en",
          name: "SpacePriorities",
          key:uuid3,
          uid:uuid4,
          tanent: class.tanent,
          realm: class.realm
        })
        MERGE (class)-[:PARENT_OF {isDeleted: false}]->(z2)
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      // Find Classification nodes (same as in up method)
      MATCH (class:Classification {isDeleted: false}) where NOT class.realm = 'Signum'
      
      // Find SpacePriority nodes that were created by this migration
      MATCH (class)-[:PARENT_OF {isDeleted: false}]->(sp_tr:SpacePriority_tr {isDeleted: false})
      MATCH (class)-[:PARENT_OF {isDeleted: false}]->(sp_en:SpacePriority_en {isDeleted: false})
      
      // Additional safety check: ensure they have the properties this migration sets
      WHERE sp_tr.name = "SpacePriorities" 
        AND sp_tr.language = "tr"
        AND sp_tr.isRoot = true
        AND sp_en.name = "SpacePriorities"
        AND sp_en.language = "en" 
        AND sp_en.isRoot = true
      
      // Delete the nodes (relationships will be automatically deleted)
      DELETE sp_tr, sp_en
    `);
  }
} 