import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '009',
  name: 'SLACalculationClassifications',
  description: 'Create comprehensive SLA calculation classification structures for multiple languages',
  timestamp: '2025-07-09T12:15:00.000Z'
})
export class SLACalculationClassificationsMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      // 1. realm'i 'Signum' olmayan Classification node'unu bul
MATCH (classification:Classification)
WHERE classification.realm <> 'Signum'
WITH classification

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA Type
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

// 2. SLAType_en node'u varsa atla, yoksa oluştur
MERGE (slaTypeEn:SLAType_en {name: "SLATypes"})
ON CREATE SET
  slaTypeEn.id = id(slaTypeEn),
  slaTypeEn.canCopied = true,
  slaTypeEn.canDelete = false,
  slaTypeEn.isActive = true,
  slaTypeEn.isCanceled = false,
  slaTypeEn.isDeleted = false,
  slaTypeEn.isRoot = true,
  slaTypeEn.key = apoc.create.uuid(),
  slaTypeEn.labels = ['SLAType_en'],
  slaTypeEn.language = 'en',
  slaTypeEn.realm = classification.realm

// Classification -> SLAType_en ilişkisini oluştur (eğer yoksa)
MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaTypeEn)

WITH slaTypeEn, classification, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd") AS todayStr, localdatetime() AS now

// 3. Lack of Service node'u varsa atla, yoksa oluştur
MERGE (lackServiceEn:SLAType {code: "serviceDeficiency", language: "en"})
ON CREATE SET
  lackServiceEn.id = id(lackServiceEn),
  lackServiceEn.canDelete = true,
  lackServiceEn.canDisplay = true,
  lackServiceEn.isActive = true,
  lackServiceEn.isCanceled = false,
  lackServiceEn.isDeleted = false,
  lackServiceEn.name = 'Service Deficiency',
  lackServiceEn.owner = 'user1',
  lackServiceEn.language = 'en',
  lackServiceEn.labels = ['SLAType'],
  lackServiceEn.code = 'serviceDeficiency',
  lackServiceEn.key = apoc.create.uuid(),
  lackServiceEn.trId = apoc.create.uuid(),
  lackServiceEn.createdAt = now,
  lackServiceEn.updatedAt = now,
  lackServiceEn.createdAtDate = todayStr,
  lackServiceEn.updatedAtDate = todayStr

// SLAType_en -> SLAType1 ilişkisi
MERGE (slaTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(lackServiceEn)

WITH slaTypeEn, classification, todayStr, now

// 4. Lack of Usage node'u varsa atla, yoksa oluştur
MERGE (lackUsageEn:SLAType {code: "usageDeficiency", language: "en"})
ON CREATE SET
  lackUsageEn.id = id(lackUsageEn),
  lackUsageEn.canDelete = true,
  lackUsageEn.canDisplay = true,
  lackUsageEn.isActive = true,
  lackUsageEn.isCanceled = false,
  lackUsageEn.isDeleted = false,
  lackUsageEn.name = 'Usage Deficiency',
  lackUsageEn.owner = 'user1',
  lackUsageEn.language = 'en',
  lackUsageEn.labels = ['SLAType'],
  lackUsageEn.code = 'usageDeficiency',
  lackUsageEn.key = apoc.create.uuid(),
  lackUsageEn.trId = apoc.create.uuid(),
  lackUsageEn.createdAt = now,
  lackUsageEn.updatedAt = now,
  lackUsageEn.createdAtDate = todayStr,
  lackUsageEn.updatedAtDate = todayStr

// SLAType_en -> SLAType2 ilişkisi
MERGE (slaTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(lackUsageEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaTypeTr:SLAType_tr {name: "SLA Tipleri"})
ON CREATE SET
  slaTypeTr.id = id(slaTypeTr),
  slaTypeTr.canCopied = true,
  slaTypeTr.canDelete = false,
  slaTypeTr.isActive = true,
  slaTypeTr.isCanceled = false,
  slaTypeTr.isDeleted = false,
  slaTypeTr.isRoot = true,
  slaTypeTr.key = apoc.create.uuid(),
  slaTypeTr.labels = ['SLAType_tr'],
  slaTypeTr.language = 'tr',
  slaTypeTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaTypeTr)

WITH classification, slaTypeTr, todayStr, now

MERGE (lackServiceTr:SLAType {code: "serviceDeficiency", language: "tr"})
ON CREATE SET
  lackServiceTr.id = id(lackServiceTr),
  lackServiceTr.canDelete = true,
  lackServiceTr.canDisplay = true,
  lackServiceTr.isActive = true,
  lackServiceTr.isCanceled = false,
  lackServiceTr.isDeleted = false,
  lackServiceTr.name = 'Hizmet Eksikliği',
  lackServiceTr.owner = 'user1',
  lackServiceTr.language = 'tr',
  lackServiceTr.labels = ['SLAType'],
  lackServiceTr.code = 'serviceDeficiency',
  lackServiceTr.key = apoc.create.uuid(),
  lackServiceTr.trId = apoc.create.uuid(),
  lackServiceTr.createdAt = now,
  lackServiceTr.updatedAt = now,
  lackServiceTr.createdAtDate = todayStr,
  lackServiceTr.updatedAtDate = todayStr

MERGE (slaTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(lackServiceTr)

WITH classification, slaTypeTr, todayStr, now

MERGE (lackUsageTr:SLAType {code: "usageDeficiency", language: "tr"})
ON CREATE SET
  lackUsageTr.id = id(lackUsageTr),
  lackUsageTr.canDelete = true,
  lackUsageTr.canDisplay = true,
  lackUsageTr.isActive = true,
  lackUsageTr.isCanceled = false,
  lackUsageTr.isDeleted = false,
  lackUsageTr.name = 'Kullanım Eksikliği',
  lackUsageTr.owner = 'user1',
  lackUsageTr.language = 'tr',
  lackUsageTr.labels = ['SLAType'],
  lackUsageTr.code = 'usageDeficiency',
  lackUsageTr.key = apoc.create.uuid(),
  lackUsageTr.trId = apoc.create.uuid(),
  lackUsageTr.createdAt = now,
  lackUsageTr.updatedAt = now,
  lackUsageTr.createdAtDate = todayStr,
  lackUsageTr.updatedAtDate = todayStr

MERGE (slaTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(lackUsageTr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA Importance Level
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaImportanceLevelEn:SLAImportanceLevel_en {name: "Importance Levels"})
ON CREATE SET
  slaImportanceLevelEn.id = id(slaImportanceLevelEn),
  slaImportanceLevelEn.canCopied = true,
  slaImportanceLevelEn.canDelete = false,
  slaImportanceLevelEn.isActive = true,
  slaImportanceLevelEn.isCanceled = false,
  slaImportanceLevelEn.isDeleted = false,
  slaImportanceLevelEn.isRoot = true,
  slaImportanceLevelEn.key = apoc.create.uuid(),
  slaImportanceLevelEn.labels = ['SLAType_en'],
  slaImportanceLevelEn.language = 'en',
  slaImportanceLevelEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelEn)

WITH slaImportanceLevelEn, classification, todayStr, now

MERGE (slaImportanceLevelHighEn:SLAImportanceLevel {code: "yHigh", language: "en"})
ON CREATE SET
  slaImportanceLevelHighEn.id = id(slaImportanceLevelHighEn),
  slaImportanceLevelHighEn.canDelete = true,
  slaImportanceLevelHighEn.canDisplay = true,
  slaImportanceLevelHighEn.isActive = true,
  slaImportanceLevelHighEn.isCanceled = false,
  slaImportanceLevelHighEn.isDeleted = false,
  slaImportanceLevelHighEn.name = 'High',
  slaImportanceLevelHighEn.owner = 'user1',
  slaImportanceLevelHighEn.language = 'en',
  slaImportanceLevelHighEn.labels = ['SLAImportanceLevel'],
  slaImportanceLevelHighEn.code = 'yHigh',
  slaImportanceLevelHighEn.key = apoc.create.uuid(),
  slaImportanceLevelHighEn.trId = apoc.create.uuid(),
  slaImportanceLevelHighEn.createdAt = now,
  slaImportanceLevelHighEn.updatedAt = now,
  slaImportanceLevelHighEn.createdAtDate = todayStr,
  slaImportanceLevelHighEn.updatedAtDate = todayStr

MERGE (slaImportanceLevelEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelHighEn)

WITH slaImportanceLevelEn, classification, todayStr, now

MERGE (slaImportanceLevelMediumEn:SLAImportanceLevel {code: "yMedium", language: "en"})
ON CREATE SET
  slaImportanceLevelMediumEn.id = id(slaImportanceLevelMediumEn),
  slaImportanceLevelMediumEn.canDelete = true,
  slaImportanceLevelMediumEn.canDisplay = true,
  slaImportanceLevelMediumEn.isActive = true,
  slaImportanceLevelMediumEn.isCanceled = false,
  slaImportanceLevelMediumEn.isDeleted = false,
  slaImportanceLevelMediumEn.name = 'Medium',
  slaImportanceLevelMediumEn.owner = 'user1',
  slaImportanceLevelMediumEn.language = 'en',
  slaImportanceLevelMediumEn.labels = ['SLAImportanceLevel'],
  slaImportanceLevelMediumEn.code = 'yMedium',
  slaImportanceLevelMediumEn.key = apoc.create.uuid(),
  slaImportanceLevelMediumEn.trId = apoc.create.uuid(),
  slaImportanceLevelMediumEn.createdAt = now,
  slaImportanceLevelMediumEn.updatedAt = now,
  slaImportanceLevelMediumEn.createdAtDate = todayStr,
  slaImportanceLevelMediumEn.updatedAtDate = todayStr

MERGE (slaImportanceLevelEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelMediumEn)

WITH slaImportanceLevelEn, classification, todayStr, now

MERGE (slaImportanceLevelLowEn:SLAImportanceLevel {code: "yLow", language: "en"})
ON CREATE SET
  slaImportanceLevelLowEn.id = id(slaImportanceLevelLowEn),
  slaImportanceLevelLowEn.canDelete = true,
  slaImportanceLevelLowEn.canDisplay = true,
  slaImportanceLevelLowEn.isActive = true,
  slaImportanceLevelLowEn.isCanceled = false,
  slaImportanceLevelLowEn.isDeleted = false,
  slaImportanceLevelLowEn.name = 'Low',
  slaImportanceLevelLowEn.owner = 'user1',
  slaImportanceLevelLowEn.language = 'en',
  slaImportanceLevelLowEn.labels = ['SLAImportanceLevel'],
  slaImportanceLevelLowEn.code = 'yLow',
  slaImportanceLevelLowEn.key = apoc.create.uuid(),
  slaImportanceLevelLowEn.trId = apoc.create.uuid(),
  slaImportanceLevelLowEn.createdAt = now,
  slaImportanceLevelLowEn.updatedAt = now,
  slaImportanceLevelLowEn.createdAtDate = todayStr,
  slaImportanceLevelLowEn.updatedAtDate = todayStr

MERGE (slaImportanceLevelEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelLowEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaImportanceLevelTr: SLAImportanceLevel_tr  {name: "Önem Dereceleri"})
ON CREATE SET
  slaImportanceLevelTr.id = id(slaImportanceLevelTr),
  slaImportanceLevelTr.canCopied = true,
  slaImportanceLevelTr.canDelete = false,
  slaImportanceLevelTr.isActive = true,
  slaImportanceLevelTr.isCanceled = false,
  slaImportanceLevelTr.isDeleted = false,
  slaImportanceLevelTr.isRoot = true,
  slaImportanceLevelTr.key = apoc.create.uuid(),
  slaImportanceLevelTr.labels = ['ImportanceLevel_tr'],
  slaImportanceLevelTr.language = 'tr',
  slaImportanceLevelTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelTr)

WITH classification, slaImportanceLevelTr, todayStr, now

MERGE (slaImportanceLevelHighTr:SLAImportanceLevel {code: "yHigh", language: "tr"})
ON CREATE SET
  slaImportanceLevelHighTr.id = id(slaImportanceLevelHighTr),
  slaImportanceLevelHighTr.canDelete = true,
  slaImportanceLevelHighTr.canDisplay = true,
  slaImportanceLevelHighTr.isActive = true,
  slaImportanceLevelHighTr.isCanceled = false,
  slaImportanceLevelHighTr.isDeleted = false,
  slaImportanceLevelHighTr.name = 'Yüksek',
  slaImportanceLevelHighTr.owner = 'user1',
  slaImportanceLevelHighTr.language = 'tr',
  slaImportanceLevelHighTr.labels = ['SLAImportanceLevel'],
  slaImportanceLevelHighTr.code = 'yHigh',
  slaImportanceLevelHighTr.key = apoc.create.uuid(),
  slaImportanceLevelHighTr.trId = apoc.create.uuid(),
  slaImportanceLevelHighTr.createdAt = now,
  slaImportanceLevelHighTr.updatedAt = now,
  slaImportanceLevelHighTr.createdAtDate = todayStr,
  slaImportanceLevelHighTr.updatedAtDate = todayStr

MERGE (slaImportanceLevelTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelHighTr)

WITH slaImportanceLevelTr, classification, todayStr, now

MERGE (slaImportanceLevelMediumTr:SLAImportanceLevel {code: "yMedium", language: "tr"})
ON CREATE SET
  slaImportanceLevelMediumTr.id = id(slaImportanceLevelMediumTr),
  slaImportanceLevelMediumTr.canDelete = true,
  slaImportanceLevelMediumTr.canDisplay = true,
  slaImportanceLevelMediumTr.isActive = true,
  slaImportanceLevelMediumTr.isCanceled = false,
  slaImportanceLevelMediumTr.isDeleted = false,
  slaImportanceLevelMediumTr.name = 'Orta',
  slaImportanceLevelMediumTr.owner = 'user1',
  slaImportanceLevelMediumTr.language = 'tr',
  slaImportanceLevelMediumTr.labels = ['SLAImportanceLevel'],
  slaImportanceLevelMediumTr.code = 'yMedium',
  slaImportanceLevelMediumTr.key = apoc.create.uuid(),
  slaImportanceLevelMediumTr.trId = apoc.create.uuid(),
  slaImportanceLevelMediumTr.createdAt = now,
  slaImportanceLevelMediumTr.updatedAt = now,
  slaImportanceLevelMediumTr.createdAtDate = todayStr,
  slaImportanceLevelMediumTr.updatedAtDate = todayStr

MERGE (slaImportanceLevelTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelMediumTr)

WITH slaImportanceLevelTr, classification, todayStr, now

MERGE (slaImportanceLevelLowTr:SLAImportanceLevel {code: "yLow", language: "tr"})
ON CREATE SET
  slaImportanceLevelLowTr.id = id(slaImportanceLevelLowTr),
  slaImportanceLevelLowTr.canDelete = true,
  slaImportanceLevelLowTr.canDisplay = true,
  slaImportanceLevelLowTr.isActive = true,
  slaImportanceLevelLowTr.isCanceled = false,
  slaImportanceLevelLowTr.isDeleted = false,
  slaImportanceLevelLowTr.name = 'Düşük',
  slaImportanceLevelLowTr.owner = 'user1',
  slaImportanceLevelLowTr.language = 'tr',
  slaImportanceLevelLowTr.labels = ['SLAImportanceLevel'],
  slaImportanceLevelLowTr.code = 'yLow',
  slaImportanceLevelLowTr.key = apoc.create.uuid(),
  slaImportanceLevelLowTr.trId = apoc.create.uuid(),
  slaImportanceLevelLowTr.createdAt = now,
  slaImportanceLevelLowTr.updatedAt = now,
  slaImportanceLevelLowTr.createdAtDate = todayStr,
  slaImportanceLevelLowTr.updatedAtDate = todayStr

MERGE (slaImportanceLevelTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaImportanceLevelLowTr)

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA HE Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaHEClassEn:SLAHEClass_en {name: "HE Class"})
ON CREATE SET
  slaHEClassEn.id = id(slaHEClassEn),
  slaHEClassEn.canCopied = true,
  slaHEClassEn.canDelete = false,
  slaHEClassEn.isActive = true,
  slaHEClassEn.isCanceled = false,
  slaHEClassEn.isDeleted = false,
  slaHEClassEn.isRoot = true,
  slaHEClassEn.key = apoc.create.uuid(),
  slaHEClassEn.labels = ['SLAHEClass_en'],
  slaHEClassEn.language = 'en',
  slaHEClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassEn)

WITH slaHEClassEn, classification, todayStr, now

MERGE (slaHEClassHighEn:SLAHEClass {code: "heHigh", language: "en"})
ON CREATE SET
  slaHEClassHighEn.id = id(slaHEClassHighEn),
  slaHEClassHighEn.canDelete = true,
  slaHEClassHighEn.canDisplay = true,
  slaHEClassHighEn.isActive = true,
  slaHEClassHighEn.isCanceled = false,
  slaHEClassHighEn.isDeleted = false,
  slaHEClassHighEn.name = 'High',
  slaHEClassHighEn.owner = 'user1',
  slaHEClassHighEn.language = 'en',
  slaHEClassHighEn.labels = ['SLAHEClass'],
  slaHEClassHighEn.code = 'heHigh',
  slaHEClassHighEn.key = apoc.create.uuid(),
  slaHEClassHighEn.trId = apoc.create.uuid(),
  slaHEClassHighEn.createdAt = now,
  slaHEClassHighEn.updatedAt = now,
  slaHEClassHighEn.createdAtDate = todayStr,
  slaHEClassHighEn.updatedAtDate = todayStr

MERGE (slaHEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassHighEn)

WITH slaHEClassEn, classification, todayStr, now

MERGE (slaHEClassMediumEn:SLAHEClass {code: "heMedium", language: "en"})
ON CREATE SET
  slaHEClassMediumEn.id = id(slaHEClassMediumEn),
  slaHEClassMediumEn.canDelete = true,
  slaHEClassMediumEn.canDisplay = true,
  slaHEClassMediumEn.isActive = true,
  slaHEClassMediumEn.isCanceled = false,
  slaHEClassMediumEn.isDeleted = false,
  slaHEClassMediumEn.name = 'Medium',
  slaHEClassMediumEn.owner = 'user1',
  slaHEClassMediumEn.language = 'en',
  slaHEClassMediumEn.labels = ['SLAHEClass'],
  slaHEClassMediumEn.code = 'heMedium',
  slaHEClassMediumEn.key = apoc.create.uuid(),
  slaHEClassMediumEn.trId = apoc.create.uuid(),
  slaHEClassMediumEn.createdAt = now,
  slaHEClassMediumEn.updatedAt = now,
  slaHEClassMediumEn.createdAtDate = todayStr,
  slaHEClassMediumEn.updatedAtDate = todayStr

MERGE (slaHEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassMediumEn)

WITH slaHEClassEn, classification, todayStr, now

MERGE (slaHEClassLowEn:SLAHEClass {code: "heLow", language: "en"})
ON CREATE SET
  slaHEClassLowEn.id = id(slaHEClassLowEn),
  slaHEClassLowEn.canDelete = true,
  slaHEClassLowEn.canDisplay = true,
  slaHEClassLowEn.isActive = true,
  slaHEClassLowEn.isCanceled = false,
  slaHEClassLowEn.isDeleted = false,
  slaHEClassLowEn.name = 'Low',
  slaHEClassLowEn.owner = 'user1',
  slaHEClassLowEn.language = 'en',
  slaHEClassLowEn.labels = ['SLAHEClass'],
  slaHEClassLowEn.code = 'heLow',
  slaHEClassLowEn.key = apoc.create.uuid(),
  slaHEClassLowEn.trId = apoc.create.uuid(),
  slaHEClassLowEn.createdAt = now,
  slaHEClassLowEn.updatedAt = now,
  slaHEClassLowEn.createdAtDate = todayStr,
  slaHEClassLowEn.updatedAtDate = todayStr

MERGE (slaHEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassLowEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaHEClassTr: SLAHEClass_tr  {name: "HE Sınıfları"})
ON CREATE SET
  slaHEClassTr.id = id(slaHEClassTr),
  slaHEClassTr.canCopied = true,
  slaHEClassTr.canDelete = false,
  slaHEClassTr.isActive = true,
  slaHEClassTr.isCanceled = false,
  slaHEClassTr.isDeleted = false,
  slaHEClassTr.isRoot = true,
  slaHEClassTr.key = apoc.create.uuid(),
  slaHEClassTr.labels = ['SLAHEClass_tr'],
  slaHEClassTr.language = 'tr',
  slaHEClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassTr)

WITH classification, slaHEClassTr, todayStr, now

MERGE (slaHEClassHighTr:SLAHEClass {code: "heHigh", language: "tr"})
ON CREATE SET
  slaHEClassHighTr.id = id(slaHEClassHighTr),
  slaHEClassHighTr.canDelete = true,
  slaHEClassHighTr.canDisplay = true,
  slaHEClassHighTr.isActive = true,
  slaHEClassHighTr.isCanceled = false,
  slaHEClassHighTr.isDeleted = false,
  slaHEClassHighTr.name = 'Yüksek',
  slaHEClassHighTr.owner = 'user1',
  slaHEClassHighTr.language = 'tr',
  slaHEClassHighTr.labels = ['SLAHEClass'],
  slaHEClassHighTr.code = 'heHigh',
  slaHEClassHighTr.key = apoc.create.uuid(),
  slaHEClassHighTr.trId = apoc.create.uuid(),
  slaHEClassHighTr.createdAt = now,
  slaHEClassHighTr.updatedAt = now,
  slaHEClassHighTr.createdAtDate = todayStr,
  slaHEClassHighTr.updatedAtDate = todayStr

MERGE (slaHEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassHighTr)

WITH slaHEClassTr, classification, todayStr, now

MERGE (slaHEClassMediumTr:SLAHEClass {code: "heMedium", language: "tr"})
ON CREATE SET
  slaHEClassMediumTr.id = id(slaHEClassMediumTr),
  slaHEClassMediumTr.canDelete = true,
  slaHEClassMediumTr.canDisplay = true,
  slaHEClassMediumTr.isActive = true,
  slaHEClassMediumTr.isCanceled = false,
  slaHEClassMediumTr.isDeleted = false,
  slaHEClassMediumTr.name = 'Orta',
  slaHEClassMediumTr.owner = 'user1',
  slaHEClassMediumTr.language = 'tr',
  slaHEClassMediumTr.labels = ['SLAHEClass'],
  slaHEClassMediumTr.code = 'heMedium',
  slaHEClassMediumTr.key = apoc.create.uuid(),
  slaHEClassMediumTr.trId = apoc.create.uuid(),
  slaHEClassMediumTr.createdAt = now,
  slaHEClassMediumTr.updatedAt = now,
  slaHEClassMediumTr.createdAtDate = todayStr,
  slaHEClassMediumTr.updatedAtDate = todayStr

MERGE (slaHEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassMediumTr)

WITH slaHEClassTr, classification, todayStr, now

MERGE (slaHEClassLowTr:SLAHEClass {code: "heLow", language: "tr"})
ON CREATE SET
  slaHEClassLowTr.id = id(slaHEClassLowTr),
  slaHEClassLowTr.canDelete = true,
  slaHEClassLowTr.canDisplay = true,
  slaHEClassLowTr.isActive = true,
  slaHEClassLowTr.isCanceled = false,
  slaHEClassLowTr.isDeleted = false,
  slaHEClassLowTr.name = 'Düşük',
  slaHEClassLowTr.owner = 'user1',
  slaHEClassLowTr.language = 'tr',
  slaHEClassLowTr.labels = ['SLAHEClass'],
  slaHEClassLowTr.code = 'heLow',
  slaHEClassLowTr.key = apoc.create.uuid(),
  slaHEClassLowTr.trId = apoc.create.uuid(),
  slaHEClassLowTr.createdAt = now,
  slaHEClassLowTr.updatedAt = now,
  slaHEClassLowTr.createdAtDate = todayStr,
  slaHEClassLowTr.updatedAtDate = todayStr

MERGE (slaHEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHEClassLowTr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA HYS Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaHYSClassEn:SLAHYSClass_en {name: "HYS Classes"})
ON CREATE SET
  slaHYSClassEn.id = id(slaHYSClassEn),
  slaHYSClassEn.canCopied = true,
  slaHYSClassEn.canDelete = false,
  slaHYSClassEn.isActive = true,
  slaHYSClassEn.isCanceled = false,
  slaHYSClassEn.isDeleted = false,
  slaHYSClassEn.isRoot = true,
  slaHYSClassEn.key = apoc.create.uuid(),
  slaHYSClassEn.labels = ['SLAHYSClass_en'],
  slaHYSClassEn.language = 'en',
  slaHYSClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassEn)

WITH slaHYSClassEn, classification, todayStr, now

MERGE (slaHYSClassUrgentEn:SLAHYSClass {code: "hysUrgent", language: "en"})
ON CREATE SET
  slaHYSClassUrgentEn.id = id(slaHYSClassUrgentEn),
  slaHYSClassUrgentEn.canDelete = true,
  slaHYSClassUrgentEn.canDisplay = true,
  slaHYSClassUrgentEn.isActive = true,
  slaHYSClassUrgentEn.isCanceled = false,
  slaHYSClassUrgentEn.isDeleted = false,
  slaHYSClassUrgentEn.name = 'Urgent',
  slaHYSClassUrgentEn.owner = 'user1',
  slaHYSClassUrgentEn.language = 'en',
  slaHYSClassUrgentEn.labels = ['SLAHYSClass'],
  slaHYSClassUrgentEn.code = 'hysUrgent',
  slaHYSClassUrgentEn.key = apoc.create.uuid(),
  slaHYSClassUrgentEn.trId = apoc.create.uuid(),
  slaHYSClassUrgentEn.createdAt = now,
  slaHYSClassUrgentEn.updatedAt = now,
  slaHYSClassUrgentEn.createdAtDate = todayStr,
  slaHYSClassUrgentEn.updatedAtDate = todayStr

MERGE (slaHYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassUrgentEn)

WITH slaHYSClassEn, classification, todayStr, now

MERGE (slaHYSClassImmediatlyEn:SLAHYSClass {code: "hysImmediatly", language: "en"})
ON CREATE SET
  slaHYSClassImmediatlyEn.id = id(slaHYSClassImmediatlyEn),
  slaHYSClassImmediatlyEn.canDelete = true,
  slaHYSClassImmediatlyEn.canDisplay = true,
  slaHYSClassImmediatlyEn.isActive = true,
  slaHYSClassImmediatlyEn.isCanceled = false,
  slaHYSClassImmediatlyEn.isDeleted = false,
  slaHYSClassImmediatlyEn.name = 'Immediatly',
  slaHYSClassImmediatlyEn.owner = 'user1',
  slaHYSClassImmediatlyEn.language = 'en',
  slaHYSClassImmediatlyEn.labels = ['SLAHYSClass'],
  slaHYSClassImmediatlyEn.code = 'hysImmediatly',
  slaHYSClassImmediatlyEn.key = apoc.create.uuid(),
  slaHYSClassImmediatlyEn.trId = apoc.create.uuid(),
  slaHYSClassImmediatlyEn.createdAt = now,
  slaHYSClassImmediatlyEn.updatedAt = now,
  slaHYSClassImmediatlyEn.createdAtDate = todayStr,
  slaHYSClassImmediatlyEn.updatedAtDate = todayStr

MERGE (slaHYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassImmediatlyEn)

WITH slaHYSClassEn, classification, todayStr, now

MERGE (slaHYSClassRegularEn:SLAHYSClass {code: "hysRegular", language: "en"})
ON CREATE SET
  slaHYSClassRegularEn.id = id(slaHYSClassRegularEn),
  slaHYSClassRegularEn.canDelete = true,
  slaHYSClassRegularEn.canDisplay = true,
  slaHYSClassRegularEn.isActive = true,
  slaHYSClassRegularEn.isCanceled = false,
  slaHYSClassRegularEn.isDeleted = false,
  slaHYSClassRegularEn.name = 'Regular',
  slaHYSClassRegularEn.owner = 'user1',
  slaHYSClassRegularEn.language = 'en',
  slaHYSClassRegularEn.labels = ['SLAHYSClass'],
  slaHYSClassRegularEn.code = 'hysRegular',
  slaHYSClassRegularEn.key = apoc.create.uuid(),
  slaHYSClassRegularEn.trId = apoc.create.uuid(),
  slaHYSClassRegularEn.createdAt = now,
  slaHYSClassRegularEn.updatedAt = now,
  slaHYSClassRegularEn.createdAtDate = todayStr,
  slaHYSClassRegularEn.updatedAtDate = todayStr

MERGE (slaHYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassRegularEn)

WITH slaHYSClassEn, classification, todayStr, now

MERGE (slaHYSClassPlannedEn:SLAHYSClass {code: "hysPlanned", language: "en"})
ON CREATE SET
  slaHYSClassPlannedEn.id = id(slaHYSClassPlannedEn),
  slaHYSClassPlannedEn.canDelete = true,
  slaHYSClassPlannedEn.canDisplay = true,
  slaHYSClassPlannedEn.isActive = true,
  slaHYSClassPlannedEn.isCanceled = false,
  slaHYSClassPlannedEn.isDeleted = false,
  slaHYSClassPlannedEn.name = 'Planned',
  slaHYSClassPlannedEn.owner = 'user1',
  slaHYSClassPlannedEn.language = 'en',
  slaHYSClassPlannedEn.labels = ['SLAHYSClass'],
  slaHYSClassPlannedEn.code = 'hysPlanned',
  slaHYSClassPlannedEn.key = apoc.create.uuid(),
  slaHYSClassPlannedEn.trId = apoc.create.uuid(),
  slaHYSClassPlannedEn.createdAt = now,
  slaHYSClassPlannedEn.updatedAt = now,
  slaHYSClassPlannedEn.createdAtDate = todayStr,
  slaHYSClassPlannedEn.updatedAtDate = todayStr

MERGE (slaHYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassPlannedEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaHYSClassTr:SLAHYSClass_tr {name: "HYS Sınıfları"})
ON CREATE SET
  slaHYSClassTr.id = id(slaHYSClassTr),
  slaHYSClassTr.canCopied = true,
  slaHYSClassTr.canDelete = false,
  slaHYSClassTr.isActive = true,
  slaHYSClassTr.isCanceled = false,
  slaHYSClassTr.isDeleted = false,
  slaHYSClassTr.isRoot = true,
  slaHYSClassTr.key = apoc.create.uuid(),
  slaHYSClassTr.labels = ['SLAHYSClass_tr'],
  slaHYSClassTr.language = 'tr',
  slaHYSClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassTr)

WITH slaHYSClassTr, classification, todayStr, now

MERGE (slaHYSClassUrgentTr:SLAHYSClass {code: "hysUrgent", language: "tr"})
ON CREATE SET
  slaHYSClassUrgentTr.id = id(slaHYSClassUrgentTr),
  slaHYSClassUrgentTr.canDelete = true,
  slaHYSClassUrgentTr.canDisplay = true,
  slaHYSClassUrgentTr.isActive = true,
  slaHYSClassUrgentTr.isCanceled = false,
  slaHYSClassUrgentTr.isDeleted = false,
  slaHYSClassUrgentTr.name = 'Acil',
  slaHYSClassUrgentTr.owner = 'user1',
  slaHYSClassUrgentTr.language = 'tr',
  slaHYSClassUrgentTr.labels = ['SLAHYSClass'],
  slaHYSClassUrgentTr.code = 'hysUrgent',
  slaHYSClassUrgentTr.key = apoc.create.uuid(),
  slaHYSClassUrgentTr.trId = apoc.create.uuid(),
  slaHYSClassUrgentTr.createdAt = now,
  slaHYSClassUrgentTr.updatedAt = now,
  slaHYSClassUrgentTr.createdAtDate = todayStr,
  slaHYSClassUrgentTr.updatedAtDate = todayStr

MERGE (slaHYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassUrgentTr)

WITH slaHYSClassTr, classification, todayStr, now

MERGE (slaHYSClassImmediatlyTr:SLAHYSClass {code: "hysImmediatly", language: "tr"})
ON CREATE SET
  slaHYSClassImmediatlyTr.id = id(slaHYSClassImmediatlyTr),
  slaHYSClassImmediatlyTr.canDelete = true,
  slaHYSClassImmediatlyTr.canDisplay = true,
  slaHYSClassImmediatlyTr.isActive = true,
  slaHYSClassImmediatlyTr.isCanceled = false,
  slaHYSClassImmediatlyTr.isDeleted = false,
  slaHYSClassImmediatlyTr.name = 'Derhal',
  slaHYSClassImmediatlyTr.owner = 'user1',
  slaHYSClassImmediatlyTr.language = 'tr',
  slaHYSClassImmediatlyTr.labels = ['SLAHYSClass'],
  slaHYSClassImmediatlyTr.code = 'hysImmediatly',
  slaHYSClassImmediatlyTr.key = apoc.create.uuid(),
  slaHYSClassImmediatlyTr.trId = apoc.create.uuid(),
  slaHYSClassImmediatlyTr.createdAt = now,
  slaHYSClassImmediatlyTr.updatedAt = now,
  slaHYSClassImmediatlyTr.createdAtDate = todayStr,
  slaHYSClassImmediatlyTr.updatedAtDate = todayStr

MERGE (slaHYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassImmediatlyTr)

WITH slaHYSClassTr, classification, todayStr, now

MERGE (slaHYSClassRegularTr:SLAHYSClass {code: "hysRegular", language: "tr"})
ON CREATE SET
  slaHYSClassRegularTr.id = id(slaHYSClassRegularTr),
  slaHYSClassRegularTr.canDelete = true,
  slaHYSClassRegularTr.canDisplay = true,
  slaHYSClassRegularTr.isActive = true,
  slaHYSClassRegularTr.isCanceled = false,
  slaHYSClassRegularTr.isDeleted = false,
  slaHYSClassRegularTr.name = 'Düzenli',
  slaHYSClassRegularTr.owner = 'user1',
  slaHYSClassRegularTr.language = 'tr',
  slaHYSClassRegularTr.labels = ['SLAHYSClass'],
  slaHYSClassRegularTr.code = 'hysRegular',
  slaHYSClassRegularTr.key = apoc.create.uuid(),
  slaHYSClassRegularTr.trId = apoc.create.uuid(),
  slaHYSClassRegularTr.createdAt = now,
  slaHYSClassRegularTr.updatedAt = now,
  slaHYSClassRegularTr.createdAtDate = todayStr,
  slaHYSClassRegularTr.updatedAtDate = todayStr

MERGE (slaHYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassRegularTr)

WITH slaHYSClassTr, classification, todayStr, now

MERGE (slaHYSClassPlannedTr:SLAHYSClass {code: "hysPlanned", language: "tr"})
ON CREATE SET
  slaHYSClassPlannedTr.id = id(slaHYSClassPlannedTr),
  slaHYSClassPlannedTr.canDelete = true,
  slaHYSClassPlannedTr.canDisplay = true,
  slaHYSClassPlannedTr.isActive = true,
  slaHYSClassPlannedTr.isCanceled = false,
  slaHYSClassPlannedTr.isDeleted = false,
  slaHYSClassPlannedTr.name = 'Planlanmış',
  slaHYSClassPlannedTr.owner = 'user1',
  slaHYSClassPlannedTr.language = 'tr',
  slaHYSClassPlannedTr.labels = ['SLAHYSClass'],
  slaHYSClassPlannedTr.code = 'hysPlanned',
  slaHYSClassPlannedTr.key = apoc.create.uuid(),
  slaHYSClassPlannedTr.trId = apoc.create.uuid(),
  slaHYSClassPlannedTr.createdAt = now,
  slaHYSClassPlannedTr.updatedAt = now,
  slaHYSClassPlannedTr.createdAtDate = todayStr,
  slaHYSClassPlannedTr.updatedAtDate = todayStr

MERGE (slaHYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHYSClassPlannedTr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA HDS Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaHDSClassEn:SLAHDSClass_en {name: "HDS Classes"})
ON CREATE SET
  slaHDSClassEn.id = id(slaHDSClassEn),
  slaHDSClassEn.canCopied = true,
  slaHDSClassEn.canDelete = false,
  slaHDSClassEn.isActive = true,
  slaHDSClassEn.isCanceled = false,
  slaHDSClassEn.isDeleted = false,
  slaHDSClassEn.isRoot = true,
  slaHDSClassEn.key = apoc.create.uuid(),
  slaHDSClassEn.labels = ['SLAHDSClass_en'],
  slaHDSClassEn.language = 'en',
  slaHDSClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassEn)

WITH slaHDSClassEn, classification, todayStr, now

MERGE (slaHDSClassUrgentEn:SLAHDSClass {code: "hdsUrgent", language: "en"})
ON CREATE SET
  slaHDSClassUrgentEn.id = id(slaHDSClassUrgentEn),
  slaHDSClassUrgentEn.canDelete = true,
  slaHDSClassUrgentEn.canDisplay = true,
  slaHDSClassUrgentEn.isActive = true,
  slaHDSClassUrgentEn.isCanceled = false,
  slaHDSClassUrgentEn.isDeleted = false,
  slaHDSClassUrgentEn.name = 'Urgent',
  slaHDSClassUrgentEn.owner = 'user1',
  slaHDSClassUrgentEn.language = 'en',
  slaHDSClassUrgentEn.labels = ['SLAHDSClass'],
  slaHDSClassUrgentEn.code = 'hdsUrgent',
  slaHDSClassUrgentEn.key = apoc.create.uuid(),
  slaHDSClassUrgentEn.trId = apoc.create.uuid(),
  slaHDSClassUrgentEn.createdAt = now,
  slaHDSClassUrgentEn.updatedAt = now,
  slaHDSClassUrgentEn.createdAtDate = todayStr,
  slaHDSClassUrgentEn.updatedAtDate = todayStr

MERGE (slaHDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassUrgentEn)

WITH slaHDSClassEn, classification, todayStr, now

MERGE (slaHDSClassImmediatlyEn:SLAHDSClass {code: "hdsImmediatly", language: "en"})
ON CREATE SET
  slaHDSClassImmediatlyEn.id = id(slaHDSClassImmediatlyEn),
  slaHDSClassImmediatlyEn.canDelete = true,
  slaHDSClassImmediatlyEn.canDisplay = true,
  slaHDSClassImmediatlyEn.isActive = true,
  slaHDSClassImmediatlyEn.isCanceled = false,
  slaHDSClassImmediatlyEn.isDeleted = false,
  slaHDSClassImmediatlyEn.name = 'Immediatly',
  slaHDSClassImmediatlyEn.owner = 'user1',
  slaHDSClassImmediatlyEn.language = 'en',
  slaHDSClassImmediatlyEn.labels = ['SLAHDSClass'],
  slaHDSClassImmediatlyEn.code = 'hdsImmediatly',
  slaHDSClassImmediatlyEn.key = apoc.create.uuid(),
  slaHDSClassImmediatlyEn.trId = apoc.create.uuid(),
  slaHDSClassImmediatlyEn.createdAt = now,
  slaHDSClassImmediatlyEn.updatedAt = now,
  slaHDSClassImmediatlyEn.createdAtDate = todayStr,
  slaHDSClassImmediatlyEn.updatedAtDate = todayStr

MERGE (slaHDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassImmediatlyEn)

WITH slaHDSClassEn, classification, todayStr, now

MERGE (slaHDSClassRegularEn:SLAHDSClass {code: "hdsRegular", language: "en"})
ON CREATE SET
  slaHDSClassRegularEn.id = id(slaHDSClassRegularEn),
  slaHDSClassRegularEn.canDelete = true,
  slaHDSClassRegularEn.canDisplay = true,
  slaHDSClassRegularEn.isActive = true,
  slaHDSClassRegularEn.isCanceled = false,
  slaHDSClassRegularEn.isDeleted = false,
  slaHDSClassRegularEn.name = 'Regular',
  slaHDSClassRegularEn.owner = 'user1',
  slaHDSClassRegularEn.language = 'en',
  slaHDSClassRegularEn.labels = ['SLAHDSClass'],
  slaHDSClassRegularEn.code = 'hdsRegular',
  slaHDSClassRegularEn.key = apoc.create.uuid(),
  slaHDSClassRegularEn.trId = apoc.create.uuid(),
  slaHDSClassRegularEn.createdAt = now,
  slaHDSClassRegularEn.updatedAt = now,
  slaHDSClassRegularEn.createdAtDate = todayStr,
  slaHDSClassRegularEn.updatedAtDate = todayStr

MERGE (slaHDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassRegularEn)

WITH slaHDSClassEn, classification, todayStr, now

MERGE (slaHDSClassPlannedEn:SLAHDSClass {code: "hdsPlanned", language: "en"})
ON CREATE SET
  slaHDSClassPlannedEn.id = id(slaHDSClassPlannedEn),
  slaHDSClassPlannedEn.canDelete = true,
  slaHDSClassPlannedEn.canDisplay = true,
  slaHDSClassPlannedEn.isActive = true,
  slaHDSClassPlannedEn.isCanceled = false,
  slaHDSClassPlannedEn.isDeleted = false,
  slaHDSClassPlannedEn.name = 'Planned',
  slaHDSClassPlannedEn.owner = 'user1',
  slaHDSClassPlannedEn.language = 'en',
  slaHDSClassPlannedEn.labels = ['SLAHDSClass'],
  slaHDSClassPlannedEn.code = 'hdsPlanned',
  slaHDSClassPlannedEn.key = apoc.create.uuid(),
  slaHDSClassPlannedEn.trId = apoc.create.uuid(),
  slaHDSClassPlannedEn.createdAt = now,
  slaHDSClassPlannedEn.updatedAt = now,
  slaHDSClassPlannedEn.createdAtDate = todayStr,
  slaHDSClassPlannedEn.updatedAtDate = todayStr

MERGE (slaHDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassPlannedEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaHDSClassTr:SLAHDSClass_tr {name: "HDS Sınıfları"})
ON CREATE SET
  slaHDSClassTr.id = id(slaHDSClassTr),
  slaHDSClassTr.canCopied = true,
  slaHDSClassTr.canDelete = false,
  slaHDSClassTr.isActive = true,
  slaHDSClassTr.isCanceled = false,
  slaHDSClassTr.isDeleted = false,
  slaHDSClassTr.isRoot = true,
  slaHDSClassTr.key = apoc.create.uuid(),
  slaHDSClassTr.labels = ['SLAHDSClass_tr'],
  slaHDSClassTr.language = 'tr',
  slaHDSClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassTr)

WITH slaHDSClassTr, classification, todayStr, now

MERGE (slaHDSClassUrgentTr:SLAHDSClass {code: "hdsUrgent", language: "tr"})
ON CREATE SET
  slaHDSClassUrgentTr.id = id(slaHDSClassUrgentTr),
  slaHDSClassUrgentTr.canDelete = true,
  slaHDSClassUrgentTr.canDisplay = true,
  slaHDSClassUrgentTr.isActive = true,
  slaHDSClassUrgentTr.isCanceled = false,
  slaHDSClassUrgentTr.isDeleted = false,
  slaHDSClassUrgentTr.name = 'Acil',
  slaHDSClassUrgentTr.owner = 'user1',
  slaHDSClassUrgentTr.language = 'tr',
  slaHDSClassUrgentTr.labels = ['SLAHDSClass'],
  slaHDSClassUrgentTr.code = 'hdsUrgent',
  slaHDSClassUrgentTr.key = apoc.create.uuid(),
  slaHDSClassUrgentTr.trId = apoc.create.uuid(),
  slaHDSClassUrgentTr.createdAt = now,
  slaHDSClassUrgentTr.updatedAt = now,
  slaHDSClassUrgentTr.createdAtDate = todayStr,
  slaHDSClassUrgentTr.updatedAtDate = todayStr

MERGE (slaHDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassUrgentTr)

WITH slaHDSClassTr, classification, todayStr, now

MERGE (slaHDSClassImmediatlyTr:SLAHDSClass {code: "hdsImmediatly", language: "tr"})
ON CREATE SET
  slaHDSClassImmediatlyTr.id = id(slaHDSClassImmediatlyTr),
  slaHDSClassImmediatlyTr.canDelete = true,
  slaHDSClassImmediatlyTr.canDisplay = true,
  slaHDSClassImmediatlyTr.isActive = true,
  slaHDSClassImmediatlyTr.isCanceled = false,
  slaHDSClassImmediatlyTr.isDeleted = false,
  slaHDSClassImmediatlyTr.name = 'Derhal',
  slaHDSClassImmediatlyTr.owner = 'user1',
  slaHDSClassImmediatlyTr.language = 'tr',
  slaHDSClassImmediatlyTr.labels = ['SLAHDSClass'],
  slaHDSClassImmediatlyTr.code = 'hdsImmediatly',
  slaHDSClassImmediatlyTr.key = apoc.create.uuid(),
  slaHDSClassImmediatlyTr.trId = apoc.create.uuid(),
  slaHDSClassImmediatlyTr.createdAt = now,
  slaHDSClassImmediatlyTr.updatedAt = now,
  slaHDSClassImmediatlyTr.createdAtDate = todayStr,
  slaHDSClassImmediatlyTr.updatedAtDate = todayStr

MERGE (slaHDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassImmediatlyTr)

WITH slaHDSClassTr, classification, todayStr, now

MERGE (slaHDSClassRegularTr:SLAHDSClass {code: "hdsRegular", language: "tr"})
ON CREATE SET
  slaHDSClassRegularTr.id = id(slaHDSClassRegularTr),
  slaHDSClassRegularTr.canDelete = true,
  slaHDSClassRegularTr.canDisplay = true,
  slaHDSClassRegularTr.isActive = true,
  slaHDSClassRegularTr.isCanceled = false,
  slaHDSClassRegularTr.isDeleted = false,
  slaHDSClassRegularTr.name = 'Düzenli',
  slaHDSClassRegularTr.owner = 'user1',
  slaHDSClassRegularTr.language = 'tr',
  slaHDSClassRegularTr.labels = ['SLAHDSClass'],
  slaHDSClassRegularTr.code = 'hdsRegular',
  slaHDSClassRegularTr.key = apoc.create.uuid(),
  slaHDSClassRegularTr.trId = apoc.create.uuid(),
  slaHDSClassRegularTr.createdAt = now,
  slaHDSClassRegularTr.updatedAt = now,
  slaHDSClassRegularTr.createdAtDate = todayStr,
  slaHDSClassRegularTr.updatedAtDate = todayStr

MERGE (slaHDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassRegularTr)

WITH slaHDSClassTr, classification, todayStr, now

MERGE (slaHDSClassPlannedTr:SLAHDSClass {code: "hdsPlanned", language: "tr"})
ON CREATE SET
  slaHDSClassPlannedTr.id = id(slaHDSClassPlannedTr),
  slaHDSClassPlannedTr.canDelete = true,
  slaHDSClassPlannedTr.canDisplay = true,
  slaHDSClassPlannedTr.isActive = true,
  slaHDSClassPlannedTr.isCanceled = false,
  slaHDSClassPlannedTr.isDeleted = false,
  slaHDSClassPlannedTr.name = 'Planlanmış',
  slaHDSClassPlannedTr.owner = 'user1',
  slaHDSClassPlannedTr.language = 'tr',
  slaHDSClassPlannedTr.labels = ['SLAHDSClass'],
  slaHDSClassPlannedTr.code = 'hdsPlanned',
  slaHDSClassPlannedTr.key = apoc.create.uuid(),
  slaHDSClassPlannedTr.trId = apoc.create.uuid(),
  slaHDSClassPlannedTr.createdAt = now,
  slaHDSClassPlannedTr.updatedAt = now,
  slaHDSClassPlannedTr.createdAtDate = todayStr,
  slaHDSClassPlannedTr.updatedAtDate = todayStr

MERGE (slaHDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaHDSClassPlannedTr)

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 Area Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (areaClassEn:AreaClass_en {name: "Area Classes"})
ON CREATE SET
  areaClassEn.id = id(areaClassEn),
  areaClassEn.canCopied = true,
  areaClassEn.canDelete = false,
  areaClassEn.isActive = true,
  areaClassEn.isCanceled = false,
  areaClassEn.isDeleted = false,
  areaClassEn.isRoot = true,
  areaClassEn.key = apoc.create.uuid(),
  areaClassEn.labels = ['AreaClass_en'],
  areaClassEn.language = 'en',
  areaClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassEn)

WITH areaClassEn, classification, todayStr, now

MERGE (areaClassAEn:AreaClass {code: "xA", language: "en"})
ON CREATE SET
  areaClassAEn.id = id(areaClassAEn),
  areaClassAEn.canDelete = true,
  areaClassAEn.canDisplay = true,
  areaClassAEn.isActive = true,
  areaClassAEn.isCanceled = false,
  areaClassAEn.isDeleted = false,
  areaClassAEn.name = 'Area A',
  areaClassAEn.owner = 'user1',
  areaClassAEn.language = 'en',
  areaClassAEn.labels = ['AreaClass'],
  areaClassAEn.code = 'xA',
  areaClassAEn.key = apoc.create.uuid(),
  areaClassAEn.trId = apoc.create.uuid(),
  areaClassAEn.createdAt = now,
  areaClassAEn.updatedAt = now,
  areaClassAEn.createdAtDate = todayStr,
  areaClassAEn.updatedAtDate = todayStr

MERGE (areaClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassAEn)

WITH areaClassEn, classification, todayStr, now

MERGE (areaClassBEn:AreaClass {code: "xB", language: "en"})
ON CREATE SET
  areaClassBEn.id = id(areaClassBEn),
  areaClassBEn.canDelete = true,
  areaClassBEn.canDisplay = true,
  areaClassBEn.isActive = true,
  areaClassBEn.isCanceled = false,
  areaClassBEn.isDeleted = false,
  areaClassBEn.name = 'Area B',
  areaClassBEn.owner = 'user1',
  areaClassBEn.language = 'en',
  areaClassBEn.labels = ['AreaClass'],
  areaClassBEn.code = 'xB',
  areaClassBEn.key = apoc.create.uuid(),
  areaClassBEn.trId = apoc.create.uuid(),
  areaClassBEn.createdAt = now,
  areaClassBEn.updatedAt = now,
  areaClassBEn.createdAtDate = todayStr,
  areaClassBEn.updatedAtDate = todayStr

MERGE (areaClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassBEn)

WITH areaClassEn, classification, todayStr, now

MERGE (areaClassCEn:AreaClass {code: "xC", language: "en"})
ON CREATE SET
  areaClassCEn.id = id(areaClassCEn),
  areaClassCEn.canDelete = true,
  areaClassCEn.canDisplay = true,
  areaClassCEn.isActive = true,
  areaClassCEn.isCanceled = false,
  areaClassCEn.isDeleted = false,
  areaClassCEn.name = 'Area C',
  areaClassCEn.owner = 'user1',
  areaClassCEn.language = 'en',
  areaClassCEn.labels = ['AreaClass'],
  areaClassCEn.code = 'xC',
  areaClassCEn.key = apoc.create.uuid(),
  areaClassCEn.trId = apoc.create.uuid(),
  areaClassCEn.createdAt = now,
  areaClassCEn.updatedAt = now,
  areaClassCEn.createdAtDate = todayStr,
  areaClassCEn.updatedAtDate = todayStr

MERGE (areaClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassCEn)

WITH areaClassEn, classification, todayStr, now

MERGE (areaClassDEn:AreaClass {code: "xD", language: "en"})
ON CREATE SET
  areaClassDEn.id = id(areaClassDEn),
  areaClassDEn.canDelete = true,
  areaClassDEn.canDisplay = true,
  areaClassDEn.isActive = true,
  areaClassDEn.isCanceled = false,
  areaClassDEn.isDeleted = false,
  areaClassDEn.name = 'Area D',
  areaClassDEn.owner = 'user1',
  areaClassDEn.language = 'en',
  areaClassDEn.labels = ['AreaClass'],
  areaClassDEn.code = 'xD',
  areaClassDEn.key = apoc.create.uuid(),
  areaClassDEn.trId = apoc.create.uuid(),
  areaClassDEn.createdAt = now,
  areaClassDEn.updatedAt = now,
  areaClassDEn.createdAtDate = todayStr,
  areaClassDEn.updatedAtDate = todayStr

MERGE (areaClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassDEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (areaClassTr:AreaClass_tr {name: "Alan Sınıfları"})
ON CREATE SET
  areaClassTr.id = id(areaClassTr),
  areaClassTr.canCopied = true,
  areaClassTr.canDelete = false,
  areaClassTr.isActive = true,
  areaClassTr.isCanceled = false,
  areaClassTr.isDeleted = false,
  areaClassTr.isRoot = true,
  areaClassTr.key = apoc.create.uuid(),
  areaClassTr.labels = ['AreaClass_tr'],
  areaClassTr.language = 'tr',
  areaClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassTr)

WITH areaClassTr, classification, todayStr, now

MERGE (areaClassATr:AreaClass {code: "xA", language: "tr"})
ON CREATE SET
  areaClassATr.id = id(areaClassATr),
  areaClassATr.canDelete = true,
  areaClassATr.canDisplay = true,
  areaClassATr.isActive = true,
  areaClassATr.isCanceled = false,
  areaClassATr.isDeleted = false,
  areaClassATr.name = 'Alan A',
  areaClassATr.owner = 'user1',
  areaClassATr.language = 'tr',
  areaClassATr.labels = ['AreaClass'],
  areaClassATr.code = 'xA',
  areaClassATr.key = apoc.create.uuid(),
  areaClassATr.trId = apoc.create.uuid(),
  areaClassATr.createdAt = now,
  areaClassATr.updatedAt = now,
  areaClassATr.createdAtDate = todayStr,
  areaClassATr.updatedAtDate = todayStr

MERGE (areaClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassATr)

WITH areaClassTr, classification, todayStr, now

MERGE (areaClassBTr:AreaClass {code: "xB", language: "tr"})
ON CREATE SET
  areaClassBTr.id = id(areaClassBTr),
  areaClassBTr.canDelete = true,
  areaClassBTr.canDisplay = true,
  areaClassBTr.isActive = true,
  areaClassBTr.isCanceled = false,
  areaClassBTr.isDeleted = false,
  areaClassBTr.name = 'Alan B',
  areaClassBTr.owner = 'user1',
  areaClassBTr.language = 'tr',
  areaClassBTr.labels = ['AreaClass'],
  areaClassBTr.code = 'xB',
  areaClassBTr.key = apoc.create.uuid(),
  areaClassBTr.trId = apoc.create.uuid(),
  areaClassBTr.createdAt = now,
  areaClassBTr.updatedAt = now,
  areaClassBTr.createdAtDate = todayStr,
  areaClassBTr.updatedAtDate = todayStr

MERGE (areaClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassBTr)

WITH areaClassTr, classification, todayStr, now

MERGE (areaClassCTr:AreaClass {code: "xC", language: "tr"})
ON CREATE SET
  areaClassCTr.id = id(areaClassCTr),
  areaClassCTr.canDelete = true,
  areaClassCTr.canDisplay = true,
  areaClassCTr.isActive = true,
  areaClassCTr.isCanceled = false,
  areaClassCTr.isDeleted = false,
  areaClassCTr.name = 'Alan C',
  areaClassCTr.owner = 'user1',
  areaClassCTr.language = 'tr',
  areaClassCTr.labels = ['AreaClass'],
  areaClassCTr.code = 'xC',
  areaClassCTr.key = apoc.create.uuid(),
  areaClassCTr.trId = apoc.create.uuid(),
  areaClassCTr.createdAt = now,
  areaClassCTr.updatedAt = now,
  areaClassCTr.createdAtDate = todayStr,
  areaClassCTr.updatedAtDate = todayStr

MERGE (areaClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassCTr)

WITH areaClassTr, classification, todayStr, now

MERGE (areaClassDTr:AreaClass {code: "xD", language: "tr"})
ON CREATE SET
  areaClassDTr.id = id(areaClassDTr),
  areaClassDTr.canDelete = true,
  areaClassDTr.canDisplay = true,
  areaClassDTr.isActive = true,
  areaClassDTr.isCanceled = false,
  areaClassDTr.isDeleted = false,
  areaClassDTr.name = 'Alan D',
  areaClassDTr.owner = 'user1',
  areaClassDTr.language = 'tr',
  areaClassDTr.labels = ['AreaClass'],
  areaClassDTr.code = 'xD',
  areaClassDTr.key = apoc.create.uuid(),
  areaClassDTr.trId = apoc.create.uuid(),
  areaClassDTr.createdAt = now,
  areaClassDTr.updatedAt = now,
  areaClassDTr.createdAtDate = todayStr,
  areaClassDTr.updatedAtDate = todayStr

MERGE (areaClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(areaClassDTr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA KE Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaKEClassEn:SLAKEClass_en {name: "KE Classes"})
ON CREATE SET
  slaKEClassEn.id = id(slaKEClassEn),
  slaKEClassEn.canCopied = true,
  slaKEClassEn.canDelete = false,
  slaKEClassEn.isActive = true,
  slaKEClassEn.isCanceled = false,
  slaKEClassEn.isDeleted = false,
  slaKEClassEn.isRoot = true,
  slaKEClassEn.key = apoc.create.uuid(),
  slaKEClassEn.labels = ['SLAKEClass_en'],
  slaKEClassEn.language = 'en',
  slaKEClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKEClassEn)

WITH slaKEClassEn, classification, todayStr, now

MERGE (SLAKEClass1En:SLAKEClass {code: "ke1", language: "en"})
ON CREATE SET
  SLAKEClass1En.id = id(SLAKEClass1En),
  SLAKEClass1En.canDelete = true,
  SLAKEClass1En.canDisplay = true,
  SLAKEClass1En.isActive = true,
  SLAKEClass1En.isCanceled = false,
  SLAKEClass1En.isDeleted = false,
  SLAKEClass1En.name = 'KE1',
  SLAKEClass1En.owner = 'user1',
  SLAKEClass1En.language = 'en',
  SLAKEClass1En.labels = ['SLAKEClass'],
  SLAKEClass1En.code = 'ke1',
  SLAKEClass1En.key = apoc.create.uuid(),
  SLAKEClass1En.trId = apoc.create.uuid(),
  SLAKEClass1En.createdAt = now,
  SLAKEClass1En.updatedAt = now,
  SLAKEClass1En.createdAtDate = todayStr,
  SLAKEClass1En.updatedAtDate = todayStr

MERGE (slaKEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass1En)

WITH slaKEClassEn, classification, todayStr, now

MERGE (slaKEClass2En:SLAKEClass {code: "ke2", language: "en"})
ON CREATE SET
  slaKEClass2En.id = id(slaKEClass2En),
  slaKEClass2En.canDelete = true,
  slaKEClass2En.canDisplay = true,
  slaKEClass2En.isActive = true,
  slaKEClass2En.isCanceled = false,
  slaKEClass2En.isDeleted = false,
  slaKEClass2En.name = 'KE2',
  slaKEClass2En.owner = 'user1',
  slaKEClass2En.language = 'en',
  slaKEClass2En.labels = ['SLAKEClass'],
  slaKEClass2En.code = 'ke2',
  slaKEClass2En.key = apoc.create.uuid(),
  slaKEClass2En.trId = apoc.create.uuid(),
  slaKEClass2En.createdAt = now,
  slaKEClass2En.updatedAt = now,
  slaKEClass2En.createdAtDate = todayStr,
  slaKEClass2En.updatedAtDate = todayStr

MERGE (slaKEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKEClass2En)

WITH slaKEClassEn, classification, todayStr, now

MERGE (SLAKEClass3En:SLAKEClass {code: "ke3", language: "en"})
ON CREATE SET
  SLAKEClass3En.id = id(SLAKEClass3En),
  SLAKEClass3En.canDelete = true,
  SLAKEClass3En.canDisplay = true,
  SLAKEClass3En.isActive = true,
  SLAKEClass3En.isCanceled = false,
  SLAKEClass3En.isDeleted = false,
  SLAKEClass3En.name = 'KE3',
  SLAKEClass3En.owner = 'user1',
  SLAKEClass3En.language = 'en',
  SLAKEClass3En.labels = ['SLAKEClass'],
  SLAKEClass3En.code = 'ke3',
  SLAKEClass3En.key = apoc.create.uuid(),
  SLAKEClass3En.trId = apoc.create.uuid(),
  SLAKEClass3En.createdAt = now,
  SLAKEClass3En.updatedAt = now,
  SLAKEClass3En.createdAtDate = todayStr,
  SLAKEClass3En.updatedAtDate = todayStr

MERGE (slaKEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass3En)

WITH slaKEClassEn, classification, todayStr, now

MERGE (SLAKEClass4En:SLAKEClass {code: "ke4", language: "en"})
ON CREATE SET
  SLAKEClass4En.id = id(SLAKEClass4En),
  SLAKEClass4En.canDelete = true,
  SLAKEClass4En.canDisplay = true,
  SLAKEClass4En.isActive = true,
  SLAKEClass4En.isCanceled = false,
  SLAKEClass4En.isDeleted = false,
  SLAKEClass4En.name = 'KE4',
  SLAKEClass4En.owner = 'user1',
  SLAKEClass4En.language = 'en',
  SLAKEClass4En.labels = ['SLAKEClass'],
  SLAKEClass4En.code = 'ke4',
  SLAKEClass4En.key = apoc.create.uuid(),
  SLAKEClass4En.trId = apoc.create.uuid(),
  SLAKEClass4En.createdAt = now,
  SLAKEClass4En.updatedAt = now,
  SLAKEClass4En.createdAtDate = todayStr,
  SLAKEClass4En.updatedAtDate = todayStr

MERGE (slaKEClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass4En)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (SLAKEClassTr:SLAKEClass_tr {name: "KE Sınıfları"})
ON CREATE SET
  SLAKEClassTr.id = id(SLAKEClassTr),
  SLAKEClassTr.canCopied = true,
  SLAKEClassTr.canDelete = false,
  SLAKEClassTr.isActive = true,
  SLAKEClassTr.isCanceled = false,
  SLAKEClassTr.isDeleted = false,
  SLAKEClassTr.isRoot = true,
  SLAKEClassTr.key = apoc.create.uuid(),
  SLAKEClassTr.labels = ['SLAKEClass_tr'],
  SLAKEClassTr.language = 'tr',
  SLAKEClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClassTr)

WITH SLAKEClassTr, classification, todayStr, now

MERGE (SLAKEClass1Tr:SLAKEClass {code: "ke1", language: "tr"})
ON CREATE SET
  SLAKEClass1Tr.id = id(SLAKEClass1Tr),
  SLAKEClass1Tr.canDelete = true,
  SLAKEClass1Tr.canDisplay = true,
  SLAKEClass1Tr.isActive = true,
  SLAKEClass1Tr.isCanceled = false,
  SLAKEClass1Tr.isDeleted = false,
  SLAKEClass1Tr.name = 'KE1',
  SLAKEClass1Tr.owner = 'user1',
  SLAKEClass1Tr.language = 'tr',
  SLAKEClass1Tr.labels = ['SLAKEClass'],
  SLAKEClass1Tr.code = 'ke1',
  SLAKEClass1Tr.key = apoc.create.uuid(),
  SLAKEClass1Tr.trId = apoc.create.uuid(),
  SLAKEClass1Tr.createdAt = now,
  SLAKEClass1Tr.updatedAt = now,
  SLAKEClass1Tr.createdAtDate = todayStr,
  SLAKEClass1Tr.updatedAtDate = todayStr

MERGE (SLAKEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass1Tr)

WITH SLAKEClassTr, classification, todayStr, now

MERGE (SLAKEClass2Tr:SLAKEClass {code: "ke2", language: "tr"})
ON CREATE SET
  SLAKEClass2Tr.id = id(SLAKEClass2Tr),
  SLAKEClass2Tr.canDelete = true,
  SLAKEClass2Tr.canDisplay = true,
  SLAKEClass2Tr.isActive = true,
  SLAKEClass2Tr.isCanceled = false,
  SLAKEClass2Tr.isDeleted = false,
  SLAKEClass2Tr.name = 'KE2',
  SLAKEClass2Tr.owner = 'user1',
  SLAKEClass2Tr.language = 'tr',
  SLAKEClass2Tr.labels = ['SLAKEClass'],
  SLAKEClass2Tr.code = 'ke2',
  SLAKEClass2Tr.key = apoc.create.uuid(),
  SLAKEClass2Tr.trId = apoc.create.uuid(),
  SLAKEClass2Tr.createdAt = now,
  SLAKEClass2Tr.updatedAt = now,
  SLAKEClass2Tr.createdAtDate = todayStr,
  SLAKEClass2Tr.updatedAtDate = todayStr

MERGE (SLAKEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass2Tr)

WITH SLAKEClassTr, classification, todayStr, now

MERGE (SLAKEClass3Tr:SLAKEClass {code: "ke3", language: "tr"})
ON CREATE SET
  SLAKEClass3Tr.id = id(SLAKEClass3Tr),
  SLAKEClass3Tr.canDelete = true,
  SLAKEClass3Tr.canDisplay = true,
  SLAKEClass3Tr.isActive = true,
  SLAKEClass3Tr.isCanceled = false,
  SLAKEClass3Tr.isDeleted = false,
  SLAKEClass3Tr.name = 'KE3',
  SLAKEClass3Tr.owner = 'user1',
  SLAKEClass3Tr.language = 'tr',
  SLAKEClass3Tr.labels = ['SLAKEClass'],
  SLAKEClass3Tr.code = 'ke3',
  SLAKEClass3Tr.key = apoc.create.uuid(),
  SLAKEClass3Tr.trId = apoc.create.uuid(),
  SLAKEClass3Tr.createdAt = now,
  SLAKEClass3Tr.updatedAt = now,
  SLAKEClass3Tr.createdAtDate = todayStr,
  SLAKEClass3Tr.updatedAtDate = todayStr

MERGE (SLAKEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass3Tr)

WITH SLAKEClassTr, classification, todayStr, now

MERGE (SLAKEClass4Tr:SLAKEClass {code: "ke4", language: "tr"})
ON CREATE SET
  SLAKEClass4Tr.id = id(SLAKEClass4Tr),
  SLAKEClass4Tr.canDelete = true,
  SLAKEClass4Tr.canDisplay = true,
  SLAKEClass4Tr.isActive = true,
  SLAKEClass4Tr.isCanceled = false,
  SLAKEClass4Tr.isDeleted = false,
  SLAKEClass4Tr.name = 'KE4',
  SLAKEClass4Tr.owner = 'user1',
  SLAKEClass4Tr.language = 'tr',
  SLAKEClass4Tr.labels = ['SLAKEClass'],
  SLAKEClass4Tr.code = 'ke4',
  SLAKEClass4Tr.key = apoc.create.uuid(),
  SLAKEClass4Tr.trId = apoc.create.uuid(),
  SLAKEClass4Tr.createdAt = now,
  SLAKEClass4Tr.updatedAt = now,
  SLAKEClass4Tr.createdAtDate = todayStr,
  SLAKEClass4Tr.updatedAtDate = todayStr

MERGE (SLAKEClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(SLAKEClass4Tr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA KYS Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaKYSClassEn:SLAKYSClass_en {name: "KYS Classes"})
ON CREATE SET
  slaKYSClassEn.id = id(slaKYSClassEn),
  slaKYSClassEn.canCopied = true,
  slaKYSClassEn.canDelete = false,
  slaKYSClassEn.isActive = true,
  slaKYSClassEn.isCanceled = false,
  slaKYSClassEn.isDeleted = false,
  slaKYSClassEn.isRoot = true,
  slaKYSClassEn.key = apoc.create.uuid(),
  slaKYSClassEn.labels = ['SLAKYSClass_en'],
  slaKYSClassEn.language = 'en',
  slaKYSClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassEn)

WITH slaKYSClassEn, classification, todayStr, now

MERGE (slaKYSClassUrgentEn:SLAKYSClass {code: "kysUrgent", language: "en"})
ON CREATE SET
  slaKYSClassUrgentEn.id = id(slaKYSClassUrgentEn),
  slaKYSClassUrgentEn.canDelete = true,
  slaKYSClassUrgentEn.canDisplay = true,
  slaKYSClassUrgentEn.isActive = true,
  slaKYSClassUrgentEn.isCanceled = false,
  slaKYSClassUrgentEn.isDeleted = false,
  slaKYSClassUrgentEn.name = 'Urgent',
  slaKYSClassUrgentEn.owner = 'user1',
  slaKYSClassUrgentEn.language = 'en',
  slaKYSClassUrgentEn.labels = ['SLAKYSClass'],
  slaKYSClassUrgentEn.code = 'kysUrgent',
  slaKYSClassUrgentEn.key = apoc.create.uuid(),
  slaKYSClassUrgentEn.trId = apoc.create.uuid(),
  slaKYSClassUrgentEn.createdAt = now,
  slaKYSClassUrgentEn.updatedAt = now,
  slaKYSClassUrgentEn.createdAtDate = todayStr,
  slaKYSClassUrgentEn.updatedAtDate = todayStr

MERGE (slaKYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassUrgentEn)

WITH slaKYSClassEn, classification, todayStr, now

MERGE (slaKYSClassImmediatlyEn:SLAKYSClass {code: "kysImmediatly", language: "en"})
ON CREATE SET
  slaKYSClassImmediatlyEn.id = id(slaKYSClassImmediatlyEn),
  slaKYSClassImmediatlyEn.canDelete = true,
  slaKYSClassImmediatlyEn.canDisplay = true,
  slaKYSClassImmediatlyEn.isActive = true,
  slaKYSClassImmediatlyEn.isCanceled = false,
  slaKYSClassImmediatlyEn.isDeleted = false,
  slaKYSClassImmediatlyEn.name = 'Immediatly',
  slaKYSClassImmediatlyEn.owner = 'user1',
  slaKYSClassImmediatlyEn.language = 'en',
  slaKYSClassImmediatlyEn.labels = ['SLAKYSClass'],
  slaKYSClassImmediatlyEn.code = 'kysImmediatly',
  slaKYSClassImmediatlyEn.key = apoc.create.uuid(),
  slaKYSClassImmediatlyEn.trId = apoc.create.uuid(),
  slaKYSClassImmediatlyEn.createdAt = now,
  slaKYSClassImmediatlyEn.updatedAt = now,
  slaKYSClassImmediatlyEn.createdAtDate = todayStr,
  slaKYSClassImmediatlyEn.updatedAtDate = todayStr

MERGE (slaKYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassImmediatlyEn)

WITH slaKYSClassEn, classification, todayStr, now

MERGE (slaKYSClassRegularEn:SLAKYSClass {code: "kysRegular", language: "en"})
ON CREATE SET
  slaKYSClassRegularEn.id = id(slaKYSClassRegularEn),
  slaKYSClassRegularEn.canDelete = true,
  slaKYSClassRegularEn.canDisplay = true,
  slaKYSClassRegularEn.isActive = true,
  slaKYSClassRegularEn.isCanceled = false,
  slaKYSClassRegularEn.isDeleted = false,
  slaKYSClassRegularEn.name = 'Regular',
  slaKYSClassRegularEn.owner = 'user1',
  slaKYSClassRegularEn.language = 'en',
  slaKYSClassRegularEn.labels = ['SLAKYSClass'],
  slaKYSClassRegularEn.code = 'kysRegular',
  slaKYSClassRegularEn.key = apoc.create.uuid(),
  slaKYSClassRegularEn.trId = apoc.create.uuid(),
  slaKYSClassRegularEn.createdAt = now,
  slaKYSClassRegularEn.updatedAt = now,
  slaKYSClassRegularEn.createdAtDate = todayStr,
  slaKYSClassRegularEn.updatedAtDate = todayStr

MERGE (slaKYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassRegularEn)

WITH slaKYSClassEn, classification, todayStr, now

MERGE (slaKYSClassPlannedEn:SLAKYSClass {code: "kysPlanned", language: "en"})
ON CREATE SET
  slaKYSClassPlannedEn.id = id(slaKYSClassPlannedEn),
  slaKYSClassPlannedEn.canDelete = true,
  slaKYSClassPlannedEn.canDisplay = true,
  slaKYSClassPlannedEn.isActive = true,
  slaKYSClassPlannedEn.isCanceled = false,
  slaKYSClassPlannedEn.isDeleted = false,
  slaKYSClassPlannedEn.name = 'Planned',
  slaKYSClassPlannedEn.owner = 'user1',
  slaKYSClassPlannedEn.language = 'en',
  slaKYSClassPlannedEn.labels = ['SLAKYSClass'],
  slaKYSClassPlannedEn.code = 'kysPlanned',
  slaKYSClassPlannedEn.key = apoc.create.uuid(),
  slaKYSClassPlannedEn.trId = apoc.create.uuid(),
  slaKYSClassPlannedEn.createdAt = now,
  slaKYSClassPlannedEn.updatedAt = now,
  slaKYSClassPlannedEn.createdAtDate = todayStr,
  slaKYSClassPlannedEn.updatedAtDate = todayStr

MERGE (slaKYSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassPlannedEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaKYSClassTr:SLAKYSClass_tr {name: "KYS Sınıfları"})
ON CREATE SET
  slaKYSClassTr.id = id(slaKYSClassTr),
  slaKYSClassTr.canCopied = true,
  slaKYSClassTr.canDelete = false,
  slaKYSClassTr.isActive = true,
  slaKYSClassTr.isCanceled = false,
  slaKYSClassTr.isDeleted = false,
  slaKYSClassTr.isRoot = true,
  slaKYSClassTr.key = apoc.create.uuid(),
  slaKYSClassTr.labels = ['SLAKYSClass_tr'],
  slaKYSClassTr.language = 'tr',
  slaKYSClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassTr)

WITH slaKYSClassTr, classification, todayStr, now

MERGE (slaKYSClassUrgentTr:SLAKYSClass {code: "kysUrgent", language: "tr"})
ON CREATE SET
  slaKYSClassUrgentTr.id = id(slaKYSClassUrgentTr),
  slaKYSClassUrgentTr.canDelete = true,
  slaKYSClassUrgentTr.canDisplay = true,
  slaKYSClassUrgentTr.isActive = true,
  slaKYSClassUrgentTr.isCanceled = false,
  slaKYSClassUrgentTr.isDeleted = false,
  slaKYSClassUrgentTr.name = 'Acil',
  slaKYSClassUrgentTr.owner = 'user1',
  slaKYSClassUrgentTr.language = 'tr',
  slaKYSClassUrgentTr.labels = ['SLAKYSClass'],
  slaKYSClassUrgentTr.code = 'kysUrgent',
  slaKYSClassUrgentTr.key = apoc.create.uuid(),
  slaKYSClassUrgentTr.trId = apoc.create.uuid(),
  slaKYSClassUrgentTr.createdAt = now,
  slaKYSClassUrgentTr.updatedAt = now,
  slaKYSClassUrgentTr.createdAtDate = todayStr,
  slaKYSClassUrgentTr.updatedAtDate = todayStr

MERGE (slaKYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassUrgentTr)

WITH slaKYSClassTr, classification, todayStr, now

MERGE (slaKYSClassImmediatlyTr:SLAKYSClass {code: "kysImmediatly", language: "tr"})
ON CREATE SET
  slaKYSClassImmediatlyTr.id = id(slaKYSClassImmediatlyTr),
  slaKYSClassImmediatlyTr.canDelete = true,
  slaKYSClassImmediatlyTr.canDisplay = true,
  slaKYSClassImmediatlyTr.isActive = true,
  slaKYSClassImmediatlyTr.isCanceled = false,
  slaKYSClassImmediatlyTr.isDeleted = false,
  slaKYSClassImmediatlyTr.name = 'Derhal',
  slaKYSClassImmediatlyTr.owner = 'user1',
  slaKYSClassImmediatlyTr.language = 'tr',
  slaKYSClassImmediatlyTr.labels = ['SLAKYSClass'],
  slaKYSClassImmediatlyTr.code = 'kysImmediatly',
  slaKYSClassImmediatlyTr.key = apoc.create.uuid(),
  slaKYSClassImmediatlyTr.trId = apoc.create.uuid(),
  slaKYSClassImmediatlyTr.createdAt = now,
  slaKYSClassImmediatlyTr.updatedAt = now,
  slaKYSClassImmediatlyTr.createdAtDate = todayStr,
  slaKYSClassImmediatlyTr.updatedAtDate = todayStr

MERGE (slaKYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassImmediatlyTr)

WITH slaKYSClassTr, classification, todayStr, now

MERGE (slaKYSClassRegularTr:SLAKYSClass {code: "kysRegular", language: "tr"})
ON CREATE SET
  slaKYSClassRegularTr.id = id(slaKYSClassRegularTr),
  slaKYSClassRegularTr.canDelete = true,
  slaKYSClassRegularTr.canDisplay = true,
  slaKYSClassRegularTr.isActive = true,
  slaKYSClassRegularTr.isCanceled = false,
  slaKYSClassRegularTr.isDeleted = false,
  slaKYSClassRegularTr.name = 'Düzenli',
  slaKYSClassRegularTr.owner = 'user1',
  slaKYSClassRegularTr.language = 'tr',
  slaKYSClassRegularTr.labels = ['SLAKYSClass'],
  slaKYSClassRegularTr.code = 'kysRegular',
  slaKYSClassRegularTr.key = apoc.create.uuid(),
  slaKYSClassRegularTr.trId = apoc.create.uuid(),
  slaKYSClassRegularTr.createdAt = now,
  slaKYSClassRegularTr.updatedAt = now,
  slaKYSClassRegularTr.createdAtDate = todayStr,
  slaKYSClassRegularTr.updatedAtDate = todayStr

MERGE (slaKYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassRegularTr)

WITH slaKYSClassTr, classification, todayStr, now

MERGE (slaKYSClassPlannedTr:SLAKYSClass {code: "kysPlanned", language: "tr"})
ON CREATE SET
  slaKYSClassPlannedTr.id = id(slaKYSClassPlannedTr),
  slaKYSClassPlannedTr.canDelete = true,
  slaKYSClassPlannedTr.canDisplay = true,
  slaKYSClassPlannedTr.isActive = true,
  slaKYSClassPlannedTr.isCanceled = false,
  slaKYSClassPlannedTr.isDeleted = false,
  slaKYSClassPlannedTr.name = 'Planlanmış',
  slaKYSClassPlannedTr.owner = 'user1',
  slaKYSClassPlannedTr.language = 'tr',
  slaKYSClassPlannedTr.labels = ['SLAKYSClass'],
  slaKYSClassPlannedTr.code = 'kysPlanned',
  slaKYSClassPlannedTr.key = apoc.create.uuid(),
  slaKYSClassPlannedTr.trId = apoc.create.uuid(),
  slaKYSClassPlannedTr.createdAt = now,
  slaKYSClassPlannedTr.updatedAt = now,
  slaKYSClassPlannedTr.createdAtDate = todayStr,
  slaKYSClassPlannedTr.updatedAtDate = todayStr

MERGE (slaKYSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKYSClassPlannedTr)


// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 SLA KDS Class
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

WITH classification, todayStr, now

MERGE (slaKDSClassEn:SLAKDSClass_en {name: "KDS Classes"})
ON CREATE SET
  slaKDSClassEn.id = id(slaKDSClassEn),
  slaKDSClassEn.canCopied = true,
  slaKDSClassEn.canDelete = false,
  slaKDSClassEn.isActive = true,
  slaKDSClassEn.isCanceled = false,
  slaKDSClassEn.isDeleted = false,
  slaKDSClassEn.isRoot = true,
  slaKDSClassEn.key = apoc.create.uuid(),
  slaKDSClassEn.labels = ['SLAKDSClass_en'],
  slaKDSClassEn.language = 'en',
  slaKDSClassEn.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassEn)

WITH slaKDSClassEn, classification, todayStr, now

MERGE (slaKDSClassUrgentEn:SLAKDSClass {code: "kdsUrgent", language: "en"})
ON CREATE SET
  slaKDSClassUrgentEn.id = id(slaKDSClassUrgentEn),
  slaKDSClassUrgentEn.canDelete = true,
  slaKDSClassUrgentEn.canDisplay = true,
  slaKDSClassUrgentEn.isActive = true,
  slaKDSClassUrgentEn.isCanceled = false,
  slaKDSClassUrgentEn.isDeleted = false,
  slaKDSClassUrgentEn.name = 'Urgent',
  slaKDSClassUrgentEn.owner = 'user1',
  slaKDSClassUrgentEn.language = 'en',
  slaKDSClassUrgentEn.labels = ['SLAKDSClass'],
  slaKDSClassUrgentEn.code = 'kdsUrgent',
  slaKDSClassUrgentEn.key = apoc.create.uuid(),
  slaKDSClassUrgentEn.trId = apoc.create.uuid(),
  slaKDSClassUrgentEn.createdAt = now,
  slaKDSClassUrgentEn.updatedAt = now,
  slaKDSClassUrgentEn.createdAtDate = todayStr,
  slaKDSClassUrgentEn.updatedAtDate = todayStr

MERGE (slaKDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassUrgentEn)

WITH slaKDSClassEn, classification, todayStr, now

MERGE (slaKDSClassImmediatlyEn:SLAKDSClass {code: "kdsImmediatly", language: "en"})
ON CREATE SET
  slaKDSClassImmediatlyEn.id = id(slaKDSClassImmediatlyEn),
  slaKDSClassImmediatlyEn.canDelete = true,
  slaKDSClassImmediatlyEn.canDisplay = true,
  slaKDSClassImmediatlyEn.isActive = true,
  slaKDSClassImmediatlyEn.isCanceled = false,
  slaKDSClassImmediatlyEn.isDeleted = false,
  slaKDSClassImmediatlyEn.name = 'Immediatly',
  slaKDSClassImmediatlyEn.owner = 'user1',
  slaKDSClassImmediatlyEn.language = 'en',
  slaKDSClassImmediatlyEn.labels = ['SLAKDSClass'],
  slaKDSClassImmediatlyEn.code = 'kdsImmediatly',
  slaKDSClassImmediatlyEn.key = apoc.create.uuid(),
  slaKDSClassImmediatlyEn.trId = apoc.create.uuid(),
  slaKDSClassImmediatlyEn.createdAt = now,
  slaKDSClassImmediatlyEn.updatedAt = now,
  slaKDSClassImmediatlyEn.createdAtDate = todayStr,
  slaKDSClassImmediatlyEn.updatedAtDate = todayStr

MERGE (slaKDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassImmediatlyEn)

WITH slaKDSClassEn, classification, todayStr, now

MERGE (slaKDSClassRegularEn:SLAKDSClass {code: "kdsRegular", language: "en"})
ON CREATE SET
  slaKDSClassRegularEn.id = id(slaKDSClassRegularEn),
  slaKDSClassRegularEn.canDelete = true,
  slaKDSClassRegularEn.canDisplay = true,
  slaKDSClassRegularEn.isActive = true,
  slaKDSClassRegularEn.isCanceled = false,
  slaKDSClassRegularEn.isDeleted = false,
  slaKDSClassRegularEn.name = 'Regular',
  slaKDSClassRegularEn.owner = 'user1',
  slaKDSClassRegularEn.language = 'en',
  slaKDSClassRegularEn.labels = ['SLAKDSClass'],
  slaKDSClassRegularEn.code = 'kdsRegular',
  slaKDSClassRegularEn.key = apoc.create.uuid(),
  slaKDSClassRegularEn.trId = apoc.create.uuid(),
  slaKDSClassRegularEn.createdAt = now,
  slaKDSClassRegularEn.updatedAt = now,
  slaKDSClassRegularEn.createdAtDate = todayStr,
  slaKDSClassRegularEn.updatedAtDate = todayStr

MERGE (slaKDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassRegularEn)

WITH slaKDSClassEn, classification, todayStr, now

MERGE (slaKDSClassPlannedEn:SLAKDSClass {code: "kdsPlanned", language: "en"})
ON CREATE SET
  slaKDSClassPlannedEn.id = id(slaKDSClassPlannedEn),
  slaKDSClassPlannedEn.canDelete = true,
  slaKDSClassPlannedEn.canDisplay = true,
  slaKDSClassPlannedEn.isActive = true,
  slaKDSClassPlannedEn.isCanceled = false,
  slaKDSClassPlannedEn.isDeleted = false,
  slaKDSClassPlannedEn.name = 'Planned',
  slaKDSClassPlannedEn.owner = 'user1',
  slaKDSClassPlannedEn.language = 'en',
  slaKDSClassPlannedEn.labels = ['SLAKDSClass'],
  slaKDSClassPlannedEn.code = 'kdsPlanned',
  slaKDSClassPlannedEn.key = apoc.create.uuid(),
  slaKDSClassPlannedEn.trId = apoc.create.uuid(),
  slaKDSClassPlannedEn.createdAt = now,
  slaKDSClassPlannedEn.updatedAt = now,
  slaKDSClassPlannedEn.createdAtDate = todayStr,
  slaKDSClassPlannedEn.updatedAtDate = todayStr

MERGE (slaKDSClassEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassPlannedEn)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (slaKDSClassTr:SLAKDSClass_tr {name: "KDS Sınıfları"})
ON CREATE SET
  slaKDSClassTr.id = id(slaKDSClassTr),
  slaKDSClassTr.canCopied = true,
  slaKDSClassTr.canDelete = false,
  slaKDSClassTr.isActive = true,
  slaKDSClassTr.isCanceled = false,
  slaKDSClassTr.isDeleted = false,
  slaKDSClassTr.isRoot = true,
  slaKDSClassTr.key = apoc.create.uuid(),
  slaKDSClassTr.labels = ['SLAKDSClass_tr'],
  slaKDSClassTr.language = 'tr',
  slaKDSClassTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassTr)

WITH slaKDSClassTr, classification, todayStr, now

MERGE (slaKDSClassUrgentTr:SLAKDSClass {code: "kdsUrgent", language: "tr"})
ON CREATE SET
  slaKDSClassUrgentTr.id = id(slaKDSClassUrgentTr),
  slaKDSClassUrgentTr.canDelete = true,
  slaKDSClassUrgentTr.canDisplay = true,
  slaKDSClassUrgentTr.isActive = true,
  slaKDSClassUrgentTr.isCanceled = false,
  slaKDSClassUrgentTr.isDeleted = false,
  slaKDSClassUrgentTr.name = 'Acil',
  slaKDSClassUrgentTr.owner = 'user1',
  slaKDSClassUrgentTr.language = 'tr',
  slaKDSClassUrgentTr.labels = ['SLAKDSClass'],
  slaKDSClassUrgentTr.code = 'kdsUrgent',
  slaKDSClassUrgentTr.key = apoc.create.uuid(),
  slaKDSClassUrgentTr.trId = apoc.create.uuid(),
  slaKDSClassUrgentTr.createdAt = now,
  slaKDSClassUrgentTr.updatedAt = now,
  slaKDSClassUrgentTr.createdAtDate = todayStr,
  slaKDSClassUrgentTr.updatedAtDate = todayStr

MERGE (slaKDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassUrgentTr)

WITH slaKDSClassTr, classification, todayStr, now

MERGE (slaKDSClassImmediatlyTr:SLAKDSClass {code: "kdsImmediatly", language: "tr"})
ON CREATE SET
  slaKDSClassImmediatlyTr.id = id(slaKDSClassImmediatlyTr),
  slaKDSClassImmediatlyTr.canDelete = true,
  slaKDSClassImmediatlyTr.canDisplay = true,
  slaKDSClassImmediatlyTr.isActive = true,
  slaKDSClassImmediatlyTr.isCanceled = false,
  slaKDSClassImmediatlyTr.isDeleted = false,
  slaKDSClassImmediatlyTr.name = 'Derhal',
  slaKDSClassImmediatlyTr.owner = 'user1',
  slaKDSClassImmediatlyTr.language = 'tr',
  slaKDSClassImmediatlyTr.labels = ['SLAKDSClass'],
  slaKDSClassImmediatlyTr.code = 'kdsImmediatly',
  slaKDSClassImmediatlyTr.key = apoc.create.uuid(),
  slaKDSClassImmediatlyTr.trId = apoc.create.uuid(),
  slaKDSClassImmediatlyTr.createdAt = now,
  slaKDSClassImmediatlyTr.updatedAt = now,
  slaKDSClassImmediatlyTr.createdAtDate = todayStr,
  slaKDSClassImmediatlyTr.updatedAtDate = todayStr

MERGE (slaKDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassImmediatlyTr)

WITH slaKDSClassTr, classification, todayStr, now

MERGE (slaKDSClassRegularTr:SLAKDSClass {code: "kdsRegular", language: "tr"})
ON CREATE SET
  slaKDSClassRegularTr.id = id(slaKDSClassRegularTr),
  slaKDSClassRegularTr.canDelete = true,
  slaKDSClassRegularTr.canDisplay = true,
  slaKDSClassRegularTr.isActive = true,
  slaKDSClassRegularTr.isCanceled = false,
  slaKDSClassRegularTr.isDeleted = false,
  slaKDSClassRegularTr.name = 'Düzenli',
  slaKDSClassRegularTr.owner = 'user1',
  slaKDSClassRegularTr.language = 'tr',
  slaKDSClassRegularTr.labels = ['SLAKDSClass'],
  slaKDSClassRegularTr.code = 'kdsRegular',
  slaKDSClassRegularTr.key = apoc.create.uuid(),
  slaKDSClassRegularTr.trId = apoc.create.uuid(),
  slaKDSClassRegularTr.createdAt = now,
  slaKDSClassRegularTr.updatedAt = now,
  slaKDSClassRegularTr.createdAtDate = todayStr,
  slaKDSClassRegularTr.updatedAtDate = todayStr

MERGE (slaKDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassRegularTr)

WITH slaKDSClassTr, classification, todayStr, now

MERGE (slaKDSClassPlannedTr:SLAKDSClass {code: "kdsPlanned", language: "tr"})
ON CREATE SET
  slaKDSClassPlannedTr.id = id(slaKDSClassPlannedTr),
  slaKDSClassPlannedTr.canDelete = true,
  slaKDSClassPlannedTr.canDisplay = true,
  slaKDSClassPlannedTr.isActive = true,
  slaKDSClassPlannedTr.isCanceled = false,
  slaKDSClassPlannedTr.isDeleted = false,
  slaKDSClassPlannedTr.name = 'Planlanmış',
  slaKDSClassPlannedTr.owner = 'user1',
  slaKDSClassPlannedTr.language = 'tr',
  slaKDSClassPlannedTr.labels = ['SLAKDSClass'],
  slaKDSClassPlannedTr.code = 'kdsPlanned',
  slaKDSClassPlannedTr.key = apoc.create.uuid(),
  slaKDSClassPlannedTr.trId = apoc.create.uuid(),
  slaKDSClassPlannedTr.createdAt = now,
  slaKDSClassPlannedTr.updatedAt = now,
  slaKDSClassPlannedTr.createdAtDate = todayStr,
  slaKDSClassPlannedTr.updatedAtDate = todayStr

MERGE (slaKDSClassTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(slaKDSClassPlannedTr)
    `);
  }

  async down(): Promise<void> {
    throw new Error('Cannot rollback sla calculation classifications - data loss is irreversible');
  }
} 