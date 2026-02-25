import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '006',
  name: 'facility_measurement_unit_main_nodes',
  description: 'Facility_measurement_unit_main_nodes',
  timestamp: '2025-07-09T11:00:15.327Z'
})
export class FacilityMeasurementUnitMainNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      // First check if Classification node exists
      OPTIONAL MATCH (class:Classification {isDeleted: false}) 
      WHERE class.realm <> 'Signum'

      // Only proceed if the Classification node exists
      WITH class
      WHERE class IS NOT NULL

      WITH class, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd:HH:mm:ss") AS todayStr, datetime() AS now 

      MERGE (smu_tr:SpaceMeasurementUnit_tr {language:"tr", name:"Alan Ölçü Birimi"})
      ON CREATE SET
        smu_tr.canCopied = true,
        smu_tr.canDelete = false,
        smu_tr.canDisplay = true,
        smu_tr.isActive = true,
        smu_tr.isDeleted = false,
        smu_tr.isRoot = true,
        smu_tr.className = 'Classification',
        smu_tr.code = 'SpaceMeasurementUnit',
        smu_tr.language = "tr",
        smu_tr.key = apoc.create.uuid(),
        smu_tr.uid = apoc.create.uuid(),
        smu_tr.tanent = class.tanent,
         smu_tr.realm = class.realm,
        smu_tr.updatedAt = now,
        smu_tr.createdAt = now
        
      MERGE (class)-[:PARENT_OF {isDeleted:false} ]->(smu_tr)

      MERGE (smu_en:SpaceMeasurementUnit_en {language:"en", name:"Space Measurement Unit"})
      ON CREATE SET
        smu_en.canCopied = true,
        smu_en.canDelete = false,
        smu_en.canDisplay = true,
        smu_en.isActive = true,
        smu_en.isDeleted = false,
        smu_en.isRoot = true,
        smu_en.className = 'Classification',
        smu_en.code = 'SpaceMeasurementUnit',
        smu_en.language = "en",
        smu_en.key = apoc.create.uuid(),
        smu_en.uid = apoc.create.uuid(),
        smu_en.tanent = class.tanent,
        smu_en.realm = class.realm,
        smu_en.updatedAt = now,
        smu_en.createdAt = now
        
      MERGE (class)-[:PARENT_OF {isDeleted:false} ]->(smu_en)
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      // Find Classification nodes (same as in up method)
      MATCH (class:Classification {isDeleted: false}) WHERE class.realm <> 'Signum'
      
      // Find SpaceMeasurementUnit nodes that were created by this migration
      MATCH (class)-[:PARENT_OF {isDeleted:false}]->(smu_tr:SpaceMeasurementUnit_tr)
      MATCH (class)-[:PARENT_OF {isDeleted:false}]->(smu_en:SpaceMeasurementUnit_en)
      
      // Additional safety check: ensure they have the properties this migration sets
      WHERE smu_tr.name = "Alan Ölçü Birimi" 
        AND smu_tr.language = "tr"
        AND smu_tr.code = "SpaceMeasurementUnit"
        AND smu_tr.isRoot = true
        AND smu_en.name = "Space Measurement Unit"
        AND smu_en.language = "en" 
        AND smu_en.code = "SpaceMeasurementUnit"
        AND smu_en.isRoot = true
      
      // Delete the nodes (relationships will be automatically deleted)
      DELETE smu_tr, smu_en
    `);
  }
} 