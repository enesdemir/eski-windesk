import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '013',
  name: 'new area class classificaion for sla calculation',
  description: 'New Area Class Classificaion For Sla Calculation',
  timestamp: '2025-08-18T08:42:40.820Z'
})
export class NewAreaClassClassificaionForSlaCalculationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) { }

  async up(): Promise<void> {
    await this.neo4jService.write(`
    MATCH (classification:Classification)
    WHERE classification.realm <> 'Signum'

    MATCH (areaClassEn:AreaClass_en)
    WITH areaClassEn, classification, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd") AS todayStr, localdatetime() AS now

    MERGE (areaClassEEn:AreaClass:Penalty {code: "xE", language: "en"})
    ON CREATE SET
      areaClassEEn.id = id(areaClassEEn),
      areaClassEEn.canDelete = true,
      areaClassEEn.canDisplay = true,
      areaClassEEn.isActive = true,
      areaClassEEn.isCanceled = false,
      areaClassEEn.isDeleted = false,
      areaClassEEn.name = 'Area E',
      areaClassEEn.owner = 'user1',
      areaClassEEn.language = 'en',
      areaClassEEn.labels = ['AreaClass'],
      areaClassEEn.code = 'xE',
      areaClassEEn.key = apoc.create.uuid(),
      areaClassEEn.trId = apoc.create.uuid(),
      areaClassEEn.createdAt = now,
      areaClassEEn.updatedAt = now,
      areaClassEEn.createdAtDate = todayStr,
      areaClassEEn.updatedAtDate = todayStr

    MERGE (areaClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false}] -> (areaClassEEn)

    WITH classification, todayStr, now 

    MATCH (areaClassTr:AreaClass_tr)
    WITH areaClassTr, classification, todayStr, now

    MERGE (areaClassETr:AreaClass:Penalty {code: "xE", language: "tr"})
    ON CREATE SET
      areaClassETr.id = id(areaClassETr),
      areaClassETr.canDelete = true,
      areaClassETr.canDisplay = true,
      areaClassETr.isActive = true,
      areaClassETr.isCanceled = false,
      areaClassETr.isDeleted = false,
      areaClassETr.name = 'Alan E',
      areaClassETr.owner = 'user1',
      areaClassETr.language = 'tr',
      areaClassETr.labels = ['AreaClass'],
      areaClassETr.code = 'xE',
      areaClassETr.key = apoc.create.uuid(),
      areaClassETr.trId = apoc.create.uuid(),
      areaClassETr.createdAt = now,
      areaClassETr.updatedAt = now,
      areaClassETr.createdAtDate = todayStr,
      areaClassETr.updatedAtDate = todayStr

    MERGE (areaClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false}] -> (areaClassETr)
  `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:AreaClass:Penalty)
      WHERE n.code = 'xE' AND n.language IN ['en', 'tr']
      DETACH DELETE n
    `);
  }
}