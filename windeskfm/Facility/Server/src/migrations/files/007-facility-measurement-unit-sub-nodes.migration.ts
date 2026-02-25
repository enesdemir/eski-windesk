import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '007',
  name: 'facility_measurement_unit_sub_nodes',
  description: 'Facility_measurement_unit_sub_nodes',
  timestamp: '2025-07-09T11:01:15.327Z'
})
export class FacilityMeasurementUnitSubNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      CALL {
      // First check if parent node exists
      OPTIONAL MATCH (smu_tr:SpaceMeasurementUnit_tr {isDeleted: false})
      WHERE smu_tr.realm <> 'Signum'

      // Only proceed if the parent node exists
      WITH smu_tr
      WHERE smu_tr IS NOT NULL

      WITH smu_tr, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd:HH:mm:ss") AS todayStr, datetime() AS now 

      MERGE (Z001:SpaceMeasurementUnit {language: "tr", code: "Z001"}) 
      ON CREATE SET  
        Z001.canDelete = true,
        Z001.canDisplay = true,
        Z001.className = "Classification",
        Z001.createdAt = now,
        Z001.description = "Nesne Alanı M2",
        Z001.isActive = true,
        Z001.isDeleted = false,
        Z001.key = apoc.create.uuid(),
        Z001.name = "Nesne Alanı",
        Z001.sortID = 1.0,
        Z001.tag = ["Nesne Alanı"],
        Z001.tanent = smu_tr.tanent,
        Z001.uid = apoc.create.uuid(),
        Z001.updatedAt = now

      MERGE (smu_tr)-[:PARENT_OF {isDeleted:false} ]->(Z001)

      MERGE (Z002:SpaceMeasurementUnit {language: "tr", code: "Z002"}) 
      ON CREATE SET  
        Z002.canDelete = true,
        Z002.canDisplay = true,
        Z002.className = "Classification",
        Z002.createdAt = now,
        Z002.description = "Bina Alanı M2",
        Z002.isActive = true,
        Z002.isDeleted = false,
        Z002.key = apoc.create.uuid(),
        Z002.name = "Bina Alanı",
        Z002.sortID = 2.0,
        Z002.tag = ["Bina Alanı"],
        Z002.tanent = smu_tr.tanent,
        Z002.uid = apoc.create.uuid(),
        Z002.updatedAt = now

      MERGE (smu_tr)-[:PARENT_OF {isDeleted:false} ]->(Z002)

      }

      CALL {
      // First check if parent node exists
      OPTIONAL MATCH (smu_en:SpaceMeasurementUnit_en {isDeleted: false})
      WHERE smu_en.realm <> 'Signum'

      // Only proceed if the parent node exists
      WITH smu_en
      WHERE smu_en IS NOT NULL

      WITH smu_en, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd:HH:mm:ss") AS todayStr, datetime() AS now1 

      MERGE (Z001E:SpaceMeasurementUnit {language: "en", code: "Z001"}) 
      ON CREATE SET  
        Z001E.canDelete = true,
        Z001E.canDisplay = true,
        Z001E.className = "Classification",
        Z001E.createdAt = now1,
        Z001E.description = "Object Area M2",
        Z001E.isActive = true,
        Z001E.isDeleted = false,
        Z001E.key = apoc.create.uuid(),
        Z001E.name = "Object Area",
        Z001E.sortID = 1.0,
        Z001E.tag = ["Object Area"],
        Z001E.tanent = smu_en.tanent,
        Z001E.uid = apoc.create.uuid(),
        Z001E.updatedAt = now1

      MERGE (smu_en)-[:PARENT_OF {isDeleted:false} ]->(Z001E)

      MERGE (Z002E:SpaceMeasurementUnit {language: "en", code: "Z002"}) 
      ON CREATE SET  
        Z002E.canDelete = true,
        Z002E.canDisplay = true,
        Z002E.className = "Classification",
        Z002E.createdAt = now1,
        Z002E.description = "Building Area M2",
        Z002E.isActive = true,
        Z002E.isDeleted = false,
        Z002E.key = apoc.create.uuid(),
        Z002E.name = "Building Area",
        Z002E.sortID = 2.0,
        Z002E.tag = ["Building Area"],
        Z002E.tanent = smu_en.tanent,
        Z002E.uid = apoc.create.uuid(),
        Z002E.updatedAt = now1

      MERGE (smu_en)-[:PARENT_OF {isDeleted:false} ]->(Z002E)
      }
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      // Find parent nodes (same as in up method)
      MATCH (smu_tr:SpaceMeasurementUnit_tr {isDeleted: false}) WHERE smu_tr.realm <> 'Signum'
      MATCH (smu_en:SpaceMeasurementUnit_en {isDeleted: false}) WHERE smu_en.realm <> 'Signum'
      
      // Find SpaceMeasurementUnit child nodes that were created by this migration
      MATCH (smu_tr)-[:PARENT_OF {isDeleted:false}]->(tr_units:SpaceMeasurementUnit)
      MATCH (smu_en)-[:PARENT_OF {isDeleted:false}]->(en_units:SpaceMeasurementUnit)
      
      // Additional safety check: ensure they have the properties this migration sets
      WHERE tr_units.className = "Classification" 
        AND tr_units.language = "tr"
        AND tr_units.code IN ["Z001", "Z002"]
        AND tr_units.name IN ["Nesne Alanı", "Bina Alanı"]
        AND en_units.className = "Classification"
        AND en_units.language = "en" 
        AND en_units.code IN ["Z001", "Z002"]
        AND en_units.name IN ["Object Area", "Building Area"]
      
      // Delete the child nodes (relationships will be automatically deleted)
      DELETE tr_units, en_units
    `);
  }
} 