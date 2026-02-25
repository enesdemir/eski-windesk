import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '005',
  name: 'add_space_sub_priority_to_classification',
  description: 'Add_space_sub_priority_to_classification',
  timestamp: '2025-07-09T10:59:15.327Z'
})
export class AddSpaceSubPriorityToClassificationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      // First match the required parent nodes
      OPTIONAL MATCH (z1: SpacePriority_tr {isDeleted: false}) WHERE NOT z1.realm = 'Signum'
      OPTIONAL MATCH (z2: SpacePriority_en {isDeleted: false}) WHERE NOT z2.realm = 'Signum'

      OPTIONAL MATCH (z11: SpacePriority_en {isDeleted: false})-[:PARENT_OF]->(t11:SpacePriority {isDeleted:false}) WHERE NOT z11.realm = 'Signum'
      OPTIONAL MATCH (z21: SpacePriority_tr {isDeleted: false})-[:PARENT_OF]->(t21:SpacePriority {isDeleted:false}) WHERE NOT z21.realm = 'Signum'

      // Only proceed if both parent nodes exist
      WITH z1, z2, t11, t21
      WHERE z1 IS NOT NULL AND z2 IS NOT NULL AND t11 IS NULL AND t21 IS NULL

      // If the above condition is met, then proceed with UUID generation
      WITH z1, z2,
          apoc.create.uuid() AS uuid1_A1, apoc.create.uuid() AS uuid1_A2,
          apoc.create.uuid() AS uuid2_A1, apoc.create.uuid() AS uuid2_A2,
          apoc.create.uuid() AS uuid1_B1, apoc.create.uuid() AS uuid1_B2,
          apoc.create.uuid() AS uuid2_B1, apoc.create.uuid() AS uuid2_B2,
          apoc.create.uuid() AS uuid1_C1, apoc.create.uuid() AS uuid1_C2,
          apoc.create.uuid() AS uuid2_C1, apoc.create.uuid() AS uuid2_C2,
          apoc.create.uuid() AS uuid1_D1, apoc.create.uuid() AS uuid1_D2,
          apoc.create.uuid() AS uuid2_D1, apoc.create.uuid() AS uuid2_D2,
          apoc.create.uuid() AS uuid1_E1, apoc.create.uuid() AS uuid1_E2,
          apoc.create.uuid() AS uuid2_E1, apoc.create.uuid() AS uuid2_E2

       
        MERGE (tr1:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority1",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid1_A1,
          labels:	["SpacePriority"],
          language:	"tr",
          name:	"A",
          sortID:	1.0,
          tag:	[],
          tanent:	z1.tanent,
          uid:	uuid1_A2,
          updatedAt: localDateTime()
        })
        MERGE (z1)-[:PARENT_OF {isDeleted: false}]->(tr1)

       WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (tr2:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority2",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid1_B1,
          labels:	["SpacePriority"],
          language:	"tr",
          name:	"B",
          sortID:	2.0,
          tag:	[],
          tanent:	z1.tanent,
          uid:	uuid1_B2,
          updatedAt: localDateTime()
        })
        MERGE (z1)-[:PARENT_OF {isDeleted: false}]->(tr2)

        WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (tr3:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority3",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid1_C1,
          labels:	["SpacePriority"],
          language:	"tr",
          name:	"C",
          sortID:	3.0,
          tag:	[],
          tanent:	z1.tanent,
          uid:	uuid1_C2,
          updatedAt: localDateTime()
        })
        MERGE (z1)-[:PARENT_OF {isDeleted: false}]->(tr3)

         WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (tr4:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority4",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid1_D1,
          labels:	["SpacePriority"],
          language:	"tr",
          name:	"D",
          sortID:	4.0,
          tag:	[],
          tanent:	z1.tanent,
          uid:	uuid1_D2,
          updatedAt: localDateTime()
        })
        MERGE (z1)-[:PARENT_OF {isDeleted: false}]->(tr4)

         WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (tr5:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority5",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid1_E1,
          labels:	["SpacePriority"],
          language:	"tr",
          name:	"E",
          sortID:	5.0,
          tag:	[],
          tanent:	z1.tanent,
          uid:	uuid1_E2,
          updatedAt: localDateTime()
        })
        MERGE (z1)-[:PARENT_OF {isDeleted: false}]->(tr5)

        WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (en1:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority1",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid2_A1,
          labels:	["SpacePriority"],
          language:	"en",
          name:	"A",
          sortID:	1.0,
          tag:	[],
          tanent:	z2.tanent,
          uid:	uuid2_A2,
          updatedAt: localDateTime()
        })
        MERGE (z2)-[:PARENT_OF {isDeleted: false}]->(en1)

        WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (en2:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority2",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid2_B1,
          labels:	["SpacePriority"],
          language:	"en",
          name:	"B",
          sortID:	2.0,
          tag:	[],
          tanent:	z2.tanent,
          uid:	uuid2_B2,
          updatedAt: localDateTime()
        })
        MERGE (z2)-[:PARENT_OF {isDeleted: false}]->(en2)

         WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (en3:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority3",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid2_C1,
          labels:	["SpacePriority"],
          language:	"en",
          name:	"C",
          sortID:	3.0,
          tag:	[],
          tanent:	z2.tanent,
          uid:	uuid2_C2,
          updatedAt: localDateTime()
        })
        MERGE (z2)-[:PARENT_OF {isDeleted: false}]->(en3)

         WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (en4:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority4",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid2_D1,
          labels:	["SpacePriority"],
          language:	"en",
          name:	"D",
          sortID:	4.0,
          tag:	[],
          tanent:	z2.tanent,
          uid:	uuid2_D2,
          updatedAt: localDateTime()
        })
        MERGE (z2)-[:PARENT_OF {isDeleted: false}]->(en4)

         WITH  uuid1_A1,  uuid1_A2,
           uuid2_A1, uuid2_A2,
           uuid1_B1, uuid1_B2,
           uuid2_B1, uuid2_B2,
           uuid1_C1, uuid1_C2,
           uuid2_C1, uuid2_C2,
           uuid1_D1, uuid1_D2,
           uuid2_D1, uuid2_D2,
           uuid1_E1, uuid1_E2,
           uuid2_E1, uuid2_E2, z1, z2

        MERGE (en5:SpacePriority {
          canDelete:	true,
          canDisplay:	true,
          className:	"Classification",
          code:	"SpacePriority5",
          createdAt:	localDateTime(),
          createdBy:	"atamer.atalay@signumtte.com",
          description:	"",
          isActive:	true,
          isDeleted:	false,
          key:	uuid2_E1,
          labels:	["SpacePriority"],
          language:	"en",
          name:	"E",
          sortID:	5.0,
          tag:	[],
          tanent:	z2.tanent,
          uid:	uuid2_E2,
          updatedAt: localDateTime()
        })
        MERGE (z2)-[:PARENT_OF {isDeleted: false}]->(en5)
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      // Find parent nodes (same as in up method)
      MATCH (z1: SpacePriority_tr {isDeleted: false}) WHERE NOT z1.realm = 'Signum'
      MATCH (z2: SpacePriority_en {isDeleted: false}) WHERE NOT z2.realm = 'Signum'
      
      // Find all SpacePriority child nodes that were created by this migration
      MATCH (z1)-[:PARENT_OF {isDeleted: false}]->(tr_priorities:SpacePriority)
      MATCH (z2)-[:PARENT_OF {isDeleted: false}]->(en_priorities:SpacePriority)
      
      // Additional safety check: ensure they have the properties this migration sets
      WHERE tr_priorities.className = "Classification" 
        AND tr_priorities.language = "tr"
        AND tr_priorities.createdBy = "atamer.atalay@signumtte.com"
        AND tr_priorities.code IN ["SpacePriority1", "SpacePriority2", "SpacePriority3", "SpacePriority4", "SpacePriority5"]
        AND en_priorities.className = "Classification"
        AND en_priorities.language = "en" 
        AND en_priorities.createdBy = "atamer.atalay@signumtte.com"
        AND en_priorities.code IN ["SpacePriority1", "SpacePriority2", "SpacePriority3", "SpacePriority4", "SpacePriority5"]
      
      // Delete the child nodes (relationships will be automatically deleted)
      DELETE tr_priorities, en_priorities
    `);
  }
} 