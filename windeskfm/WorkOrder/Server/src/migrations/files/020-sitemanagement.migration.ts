import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '020',
  name: 'siteManagement',
  description: 'SiteManagement',
  timestamp: '2025-10-08T10:21:56.830Z',
})
export class SitemanagementMigration implements IMigration {
  constructor(private readonly neo4jService: Neo4jService, protected readonly ogmService: OgmService) {}

  async up(): Promise<void> {
    const cypher = `
      // 1. realm'i 'Signum' olmayan Classification node'unu bul
MATCH (classification:Classification)
WHERE classification.realm <> 'Signum'
WITH classification

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 BankAccountType
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

// 2. BankAccountType_en node'u varsa atla, yoksa oluştur
MERGE (BankAccountTypeEn:BankAccountType_en {name: "BankAccountType"})
ON CREATE SET
  BankAccountTypeEn.id = id(BankAccountTypeEn),
  BankAccountTypeEn.canCopied = true,
  BankAccountTypeEn.canDelete = false,
  BankAccountTypeEn.isActive = true,
  BankAccountTypeEn.isCanceled = false,
  BankAccountTypeEn.isDeleted = false,
  BankAccountTypeEn.isRoot = true,
  BankAccountTypeEn.key = apoc.create.uuid(),
  BankAccountTypeEn.labels = ['BankAccountType_en'],
  BankAccountTypeEn.language = 'en',
  BankAccountTypeEn.realm = classification.realm

// Classification -> BankAccountType_en ilişkisini oluştur (eğer yoksa)
MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountTypeEn)

WITH BankAccountTypeEn, classification, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd") AS todayStr, localdatetime() AS now

// 3. Time Deposit Account node'u varsa atla, yoksa oluştur
MERGE (BankAccountType1:BankAccountType {code: "Time Deposit Account", language: "en"})
ON CREATE SET
  BankAccountType1.id = id(BankAccountType1),
  BankAccountType1.canDelete = true,
  BankAccountType1.canDisplay = true,
  BankAccountType1.isActive = true,
  BankAccountType1.isCanceled = false,
  BankAccountType1.isDeleted = false,
  BankAccountType1.name = 'Time Deposit Account',
  BankAccountType1.owner = 'user1',
  BankAccountType1.language = 'en',
  BankAccountType1.labels = ['BankAccountType'],
  BankAccountType1.code = 'Time Deposit Account',
  BankAccountType1.key = apoc.create.uuid(),
  BankAccountType1.trId = apoc.create.uuid(),
  BankAccountType1.createdAt = now,
  BankAccountType1.updatedAt = now,
  BankAccountType1.createdAtDate = todayStr,
  BankAccountType1.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType1 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType1)

WITH BankAccountTypeEn, classification, todayStr, now

// 4. Demand Deposit Account node'u varsa atla, yoksa oluştur
MERGE (BankAccountType2:BankAccountType {code: "Demand Deposit Account", language: "en"})
ON CREATE SET
  BankAccountType2.id = id(BankAccountType2),
  BankAccountType2.canDelete = true,
  BankAccountType2.canDisplay = true,
  BankAccountType2.isActive = true,
  BankAccountType2.isCanceled = false,
  BankAccountType2.isDeleted = false,
  BankAccountType2.name = 'Demand Deposit Account',
  BankAccountType2.owner = 'user1',
  BankAccountType2.language = 'en',
  BankAccountType2.labels = ['BankAccountType'],
  BankAccountType2.code = 'Demand Deposit Account',
  BankAccountType2.key = apoc.create.uuid(),
  BankAccountType2.trId = apoc.create.uuid(),
  BankAccountType2.createdAt = now,
  BankAccountType2.updatedAt = now,
  BankAccountType2.createdAtDate = todayStr,
  BankAccountType2.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType2 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType2)

// POS node'u varsa atla, yoksa oluştur
MERGE (BankAccountType3:BankAccountType {code: "POS", language: "en"})
ON CREATE SET
  BankAccountType3.id = id(BankAccountType3),
  BankAccountType3.canDelete = true,
  BankAccountType3.canDisplay = true,
  BankAccountType3.isActive = true,
  BankAccountType3.isCanceled = false,
  BankAccountType3.isDeleted = false,
  BankAccountType3.name = 'POS',
  BankAccountType3.owner = 'user1',
  BankAccountType3.language = 'en',
  BankAccountType3.labels = ['BankAccountType'],
  BankAccountType3.code = 'POS',
  BankAccountType3.key = apoc.create.uuid(),
  BankAccountType3.trId = apoc.create.uuid(),
  BankAccountType3.createdAt = now,
  BankAccountType3.updatedAt = now,
  BankAccountType3.createdAtDate = todayStr,
  BankAccountType3.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType3 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType3)

// Utilization node'u varsa atla, yoksa oluştur
MERGE (BankAccountType4:BankAccountType {code: "Utilization", language: "en"})
ON CREATE SET
  BankAccountType4.id = id(BankAccountType4),
  BankAccountType4.canDelete = true,
  BankAccountType4.canDisplay = true,
  BankAccountType4.isActive = true,
  BankAccountType4.isCanceled = false,
  BankAccountType4.isDeleted = false,
  BankAccountType4.name = 'Utilization',
  BankAccountType4.owner = 'user1',
  BankAccountType4.language = 'en',
  BankAccountType4.labels = ['BankAccountType'],
  BankAccountType4.code = 'Utilization',
  BankAccountType4.key = apoc.create.uuid(),
  BankAccountType4.trId = apoc.create.uuid(),
  BankAccountType4.createdAt = now,
  BankAccountType4.updatedAt = now,
  BankAccountType4.createdAtDate = todayStr,
  BankAccountType4.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType4 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType4)

// Collection node'u varsa atla, yoksa oluştur
MERGE (BankAccountType5:BankAccountType {code: "Collection", language: "en"})
ON CREATE SET
  BankAccountType5.id = id(BankAccountType5),
  BankAccountType5.canDelete = true,
  BankAccountType5.canDisplay = true,
  BankAccountType5.isActive = true,
  BankAccountType5.isCanceled = false,
  BankAccountType5.isDeleted = false,
  BankAccountType5.name = 'Collection',
  BankAccountType5.owner = 'user1',
  BankAccountType5.language = 'en',
  BankAccountType5.labels = ['BankAccountType'],
  BankAccountType5.code = 'Collection',
  BankAccountType5.key = apoc.create.uuid(),
  BankAccountType5.trId = apoc.create.uuid(),
  BankAccountType5.createdAt = now,
  BankAccountType5.updatedAt = now,
  BankAccountType5.createdAtDate = todayStr,
  BankAccountType5.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType5 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType5)

// Seniority node'u varsa atla, yoksa oluştur
MERGE (BankAccountType6:BankAccountType {code: "Seniority", language: "en"})
ON CREATE SET
  BankAccountType6.id = id(BankAccountType6),
  BankAccountType6.canDelete = true,
  BankAccountType6.canDisplay = true,
  BankAccountType6.isActive = true,
  BankAccountType6.isCanceled = false,
  BankAccountType6.isDeleted = false,
  BankAccountType6.name = 'Seniority',
  BankAccountType6.owner = 'user1',
  BankAccountType6.language = 'en',
  BankAccountType6.labels = ['BankAccountType'],
  BankAccountType6.code = 'Seniority',
  BankAccountType6.key = apoc.create.uuid(),
  BankAccountType6.trId = apoc.create.uuid(),
  BankAccountType6.createdAt = now,
  BankAccountType6.updatedAt = now,
  BankAccountType6.createdAtDate = todayStr,
  BankAccountType6.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType6 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType6)

// Single Payment POS Transaction node'u varsa atla, yoksa oluştur
MERGE (BankAccountType7:BankAccountType {code: "Single Payment POS Transaction", language: "en"})
ON CREATE SET
  BankAccountType7.id = id(BankAccountType7),
  BankAccountType7.canDelete = true,
  BankAccountType7.canDisplay = true,
  BankAccountType7.isActive = true,
  BankAccountType7.isCanceled = false,
  BankAccountType7.isDeleted = false,
  BankAccountType7.name = 'Single Payment POS Transaction',
  BankAccountType7.owner = 'user1',
  BankAccountType7.language = 'en',
  BankAccountType7.labels = ['BankAccountType'],
  BankAccountType7.code = 'Single Payment POS Transaction',
  BankAccountType7.key = apoc.create.uuid(),
  BankAccountType7.trId = apoc.create.uuid(),
  BankAccountType7.createdAt = now,
  BankAccountType7.updatedAt = now,
  BankAccountType7.createdAtDate = todayStr,
  BankAccountType7.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType7 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType7)

// Installment POS Transaction node'u varsa atla, yoksa oluştur
MERGE (BankAccountType8:BankAccountType {code: "Installment POS Transaction", language: "en"})
ON CREATE SET
  BankAccountType8.id = id(BankAccountType8),
  BankAccountType8.canDelete = true,
  BankAccountType8.canDisplay = true,
  BankAccountType8.isActive = true,
  BankAccountType8.isCanceled = false,
  BankAccountType8.isDeleted = false,
  BankAccountType8.name = 'Installment POS Transaction',
  BankAccountType8.owner = 'user1',
  BankAccountType8.language = 'en',
  BankAccountType8.labels = ['BankAccountType'],
  BankAccountType8.code = 'Installment POS Transaction',
  BankAccountType8.key = apoc.create.uuid(),
  BankAccountType8.trId = apoc.create.uuid(),
  BankAccountType8.createdAt = now,
  BankAccountType8.updatedAt = now,
  BankAccountType8.createdAtDate = todayStr,
  BankAccountType8.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType8 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType8)

// Advance node'u varsa atla, yoksa oluştur
MERGE (BankAccountType9:BankAccountType {code: "Advance", language: "en"})
ON CREATE SET
  BankAccountType9.id = id(BankAccountType9),
  BankAccountType9.canDelete = true,
  BankAccountType9.canDisplay = true,
  BankAccountType9.isActive = true,
  BankAccountType9.isCanceled = false,
  BankAccountType9.isDeleted = false,
  BankAccountType9.name = 'Advance',
  BankAccountType9.owner = 'user1',
  BankAccountType9.language = 'en',
  BankAccountType9.labels = ['BankAccountType'],
  BankAccountType9.code = 'Advance',
  BankAccountType9.key = apoc.create.uuid(),
  BankAccountType9.trId = apoc.create.uuid(),
  BankAccountType9.createdAt = now,
  BankAccountType9.updatedAt = now,
  BankAccountType9.createdAtDate = todayStr,
  BankAccountType9.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType9 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType9)

// Duplicate node'u varsa atla, yoksa oluştur
MERGE (BankAccountType10:BankAccountType {code: "Duplicate", language: "en"})
ON CREATE SET
  BankAccountType10.id = id(BankAccountType10),
  BankAccountType10.canDelete = true,
  BankAccountType10.canDisplay = true,
  BankAccountType10.isActive = true,
  BankAccountType10.isCanceled = false,
  BankAccountType10.isDeleted = false,
  BankAccountType10.name = 'Duplicate',
  BankAccountType10.owner = 'user1',
  BankAccountType10.language = 'en',
  BankAccountType10.labels = ['BankAccountType'],
  BankAccountType10.code = 'Duplicate',
  BankAccountType10.key = apoc.create.uuid(),
  BankAccountType10.trId = apoc.create.uuid(),
  BankAccountType10.createdAt = now,
  BankAccountType10.updatedAt = now,
  BankAccountType10.createdAtDate = todayStr,
  BankAccountType10.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType10 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType10)

// POS & Demand Deposit Account node'u varsa atla, yoksa oluştur
MERGE (BankAccountType11:BankAccountType {code: "POS & Demand Deposit Account", language: "en"})
ON CREATE SET
  BankAccountType11.id = id(BankAccountType11),
  BankAccountType11.canDelete = true,
  BankAccountType11.canDisplay = true,
  BankAccountType11.isActive = true,
  BankAccountType11.isCanceled = false,
  BankAccountType11.isDeleted = false,
  BankAccountType11.name = 'POS & Demand Deposit Account',
  BankAccountType11.owner = 'user1',
  BankAccountType11.language = 'en',
  BankAccountType11.labels = ['BankAccountType'],
  BankAccountType11.code = 'POS & Demand Deposit Account',
  BankAccountType11.key = apoc.create.uuid(),
  BankAccountType11.trId = apoc.create.uuid(),
  BankAccountType11.createdAt = now,
  BankAccountType11.updatedAt = now,
  BankAccountType11.createdAtDate = todayStr,
  BankAccountType11.updatedAtDate = todayStr

// BankAccountType_en -> BankAccountType11 ilişkisi
MERGE (BankAccountTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType11)


// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (BankAccountTypeTr:BankAccountType_tr {name: "BankAccountType"})
ON CREATE SET
  BankAccountTypeTr.id = id(BankAccountTypeTr),
  BankAccountTypeTr.canCopied = true,
  BankAccountTypeTr.canDelete = false,
  BankAccountTypeTr.isActive = true,
  BankAccountTypeTr.isCanceled = false,
  BankAccountTypeTr.isDeleted = false,
  BankAccountTypeTr.isRoot = true,
  BankAccountTypeTr.key = apoc.create.uuid(),
  BankAccountTypeTr.labels = ['BankAccountType_tr'],
  BankAccountTypeTr.language = 'tr',
  BankAccountTypeTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountTypeTr)

WITH classification, BankAccountTypeTr, todayStr, now

MERGE (BankAccountType1:BankAccountType {code: "Time Deposit Account", language: "tr"})
ON CREATE SET
  BankAccountType1.id = id(BankAccountType1),
  BankAccountType1.canDelete = true,
  BankAccountType1.canDisplay = true,
  BankAccountType1.isActive = true,
  BankAccountType1.isCanceled = false,
  BankAccountType1.isDeleted = false,
  BankAccountType1.name = 'Time Deposit Account',
  BankAccountType1.owner = 'user1',
  BankAccountType1.language = 'tr',
  BankAccountType1.labels = ['BankAccountType'],
  BankAccountType1.code = 'Time Deposit Account',
  BankAccountType1.key = apoc.create.uuid(),
  BankAccountType1.trId = apoc.create.uuid(),
  BankAccountType1.createdAt = now,
  BankAccountType1.updatedAt = now,
  BankAccountType1.createdAtDate = todayStr,
  BankAccountType1.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType1)

WITH classification, BankAccountTypeTr, todayStr, now

MERGE (BankAccountType2:BankAccountType {code: "Demand Deposit Account", language: "tr"})
ON CREATE SET
  BankAccountType2.id = id(BankAccountType2),
  BankAccountType2.canDelete = true,
  BankAccountType2.canDisplay = true,
  BankAccountType2.isActive = true,
  BankAccountType2.isCanceled = false,
  BankAccountType2.isDeleted = false,
  BankAccountType2.name = 'Demand Deposit Account',
  BankAccountType2.owner = 'user1',
  BankAccountType2.language = 'tr',
  BankAccountType2.labels = ['BankAccountType'],
  BankAccountType2.code = 'Demand Deposit Account',
  BankAccountType2.key = apoc.create.uuid(),
  BankAccountType2.trId = apoc.create.uuid(),
  BankAccountType2.createdAt = now,
  BankAccountType2.updatedAt = now,
  BankAccountType2.createdAtDate = todayStr,
  BankAccountType2.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType2)

MERGE (BankAccountType3:BankAccountType {code: "POS", language: "tr"})
ON CREATE SET
  BankAccountType3.id = id(BankAccountType3),
  BankAccountType3.canDelete = true,
  BankAccountType3.canDisplay = true,
  BankAccountType3.isActive = true,
  BankAccountType3.isCanceled = false,
  BankAccountType3.isDeleted = false,
  BankAccountType3.name = 'POS',
  BankAccountType3.owner = 'user1',
  BankAccountType3.language = 'tr',
  BankAccountType3.labels = ['BankAccountType'],
  BankAccountType3.code = 'POS',
  BankAccountType3.key = apoc.create.uuid(),
  BankAccountType3.trId = apoc.create.uuid(),
  BankAccountType3.createdAt = now,
  BankAccountType3.updatedAt = now,
  BankAccountType3.createdAtDate = todayStr,
  BankAccountType3.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType3)

MERGE (BankAccountType4:BankAccountType {code: "Utilization", language: "tr"})
ON CREATE SET
  BankAccountType4.id = id(BankAccountType4),
  BankAccountType4.canDelete = true,
  BankAccountType4.canDisplay = true,
  BankAccountType4.isActive = true,
  BankAccountType4.isCanceled = false,
  BankAccountType4.isDeleted = false,
  BankAccountType4.name = 'Utilization',
  BankAccountType4.owner = 'user1',
  BankAccountType4.language = 'tr',
  BankAccountType4.labels = ['BankAccountType'],
  BankAccountType4.code = 'Utilization',
  BankAccountType4.key = apoc.create.uuid(),
  BankAccountType4.trId = apoc.create.uuid(),
  BankAccountType4.createdAt = now,
  BankAccountType4.updatedAt = now,
  BankAccountType4.createdAtDate = todayStr,
  BankAccountType4.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType4)

MERGE (BankAccountType5:BankAccountType {code: "Collection", language: "tr"})
ON CREATE SET
  BankAccountType5.id = id(BankAccountType5),
  BankAccountType5.canDelete = true,
  BankAccountType5.canDisplay = true,
  BankAccountType5.isActive = true,
  BankAccountType5.isCanceled = false,
  BankAccountType5.isDeleted = false,
  BankAccountType5.name = 'Collection',
  BankAccountType5.owner = 'user1',
  BankAccountType5.language = 'tr',
  BankAccountType5.labels = ['BankAccountType'],
  BankAccountType5.code = 'Collection',
  BankAccountType5.key = apoc.create.uuid(),
  BankAccountType5.trId = apoc.create.uuid(),
  BankAccountType5.createdAt = now,
  BankAccountType5.updatedAt = now,
  BankAccountType5.createdAtDate = todayStr,
  BankAccountType5.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType5)

MERGE (BankAccountType6:BankAccountType {code: "Seniority", language: "tr"})
ON CREATE SET
  BankAccountType6.id = id(BankAccountType6),
  BankAccountType6.canDelete = true,
  BankAccountType6.canDisplay = true,
  BankAccountType6.isActive = true,
  BankAccountType6.isCanceled = false,
  BankAccountType6.isDeleted = false,
  BankAccountType6.name = 'Seniority',
  BankAccountType6.owner = 'user1',
  BankAccountType6.language = 'tr',
  BankAccountType6.labels = ['BankAccountType'],
  BankAccountType6.code = 'Seniority',
  BankAccountType6.key = apoc.create.uuid(),
  BankAccountType6.trId = apoc.create.uuid(),
  BankAccountType6.createdAt = now,
  BankAccountType6.updatedAt = now,
  BankAccountType6.createdAtDate = todayStr,
  BankAccountType6.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType6)

MERGE (BankAccountType7:BankAccountType {code: "Single Payment POS Transaction", language: "tr"})
ON CREATE SET
  BankAccountType7.id = id(BankAccountType7),
  BankAccountType7.canDelete = true,
  BankAccountType7.canDisplay = true,
  BankAccountType7.isActive = true,
  BankAccountType7.isCanceled = false,
  BankAccountType7.isDeleted = false,
  BankAccountType7.name = 'Single Payment POS Transaction',
  BankAccountType7.owner = 'user1',
  BankAccountType7.language = 'tr',
  BankAccountType7.labels = ['BankAccountType'],
  BankAccountType7.code = 'Single Payment POS Transaction',
  BankAccountType7.key = apoc.create.uuid(),
  BankAccountType7.trId = apoc.create.uuid(),
  BankAccountType7.createdAt = now,
  BankAccountType7.updatedAt = now,
  BankAccountType7.createdAtDate = todayStr,
  BankAccountType7.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType7)

MERGE (BankAccountType8:BankAccountType {code: "Installment POS Transaction", language: "tr"})
ON CREATE SET
  BankAccountType8.id = id(BankAccountType8),
  BankAccountType8.canDelete = true,
  BankAccountType8.canDisplay = true,
  BankAccountType8.isActive = true,
  BankAccountType8.isCanceled = false,
  BankAccountType8.isDeleted = false,
  BankAccountType8.name = 'Installment POS Transaction',
  BankAccountType8.owner = 'user1',
  BankAccountType8.language = 'tr',
  BankAccountType8.labels = ['BankAccountType'],
  BankAccountType8.code = 'Installment POS Transaction',
  BankAccountType8.key = apoc.create.uuid(),
  BankAccountType8.trId = apoc.create.uuid(),
  BankAccountType8.createdAt = now,
  BankAccountType8.updatedAt = now,
  BankAccountType8.createdAtDate = todayStr,
  BankAccountType8.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType8)

MERGE (BankAccountType9:BankAccountType {code: "Advance", language: "tr"})
ON CREATE SET
  BankAccountType9.id = id(BankAccountType9),
  BankAccountType9.canDelete = true,
  BankAccountType9.canDisplay = true,
  BankAccountType9.isActive = true,
  BankAccountType9.isCanceled = false,
  BankAccountType9.isDeleted = false,
  BankAccountType9.name = 'Advance',
  BankAccountType9.owner = 'user1',
  BankAccountType9.language = 'tr',
  BankAccountType9.labels = ['BankAccountType'],
  BankAccountType9.code = 'Advance',
  BankAccountType9.key = apoc.create.uuid(),
  BankAccountType9.trId = apoc.create.uuid(),
  BankAccountType9.createdAt = now,
  BankAccountType9.updatedAt = now,
  BankAccountType9.createdAtDate = todayStr,
  BankAccountType9.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType9)

MERGE (BankAccountType10:BankAccountType {code: "Duplicate", language: "tr"})
ON CREATE SET
  BankAccountType10.id = id(BankAccountType10),
  BankAccountType10.canDelete = true,
  BankAccountType10.canDisplay = true,
  BankAccountType10.isActive = true,
  BankAccountType10.isCanceled = false,
  BankAccountType10.isDeleted = false,
  BankAccountType10.name = 'Duplicate',
  BankAccountType10.owner = 'user1',
  BankAccountType10.language = 'tr',
  BankAccountType10.labels = ['BankAccountType'],
  BankAccountType10.code = 'Duplicate',
  BankAccountType10.key = apoc.create.uuid(),
  BankAccountType10.trId = apoc.create.uuid(),
  BankAccountType10.createdAt = now,
  BankAccountType10.updatedAt = now,
  BankAccountType10.createdAtDate = todayStr,
  BankAccountType10.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType10)

MERGE (BankAccountType11:BankAccountType {code: "POS & Demand Deposit Account", language: "tr"})
ON CREATE SET
  BankAccountType11.id = id(BankAccountType11),
  BankAccountType11.canDelete = true,
  BankAccountType11.canDisplay = true,
  BankAccountType11.isActive = true,
  BankAccountType11.isCanceled = false,
  BankAccountType11.isDeleted = false,
  BankAccountType11.name = 'POS & Demand Deposit Account',
  BankAccountType11.owner = 'user1',
  BankAccountType11.language = 'tr',
  BankAccountType11.labels = ['BankAccountType'],
  BankAccountType11.code = 'POS & Demand Deposit Account',
  BankAccountType11.key = apoc.create.uuid(),
  BankAccountType11.trId = apoc.create.uuid(),
  BankAccountType11.createdAt = now,
  BankAccountType11.updatedAt = now,
  BankAccountType11.createdAtDate = todayStr,
  BankAccountType11.updatedAtDate = todayStr

MERGE (BankAccountTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BankAccountType11)


    `;

    await this.neo4jService.write(cypher);

    const cypher2 = `
      // 1. realm'i 'Signum' olmayan Classification node'unu bul
MATCH (classification:Classification)
WHERE classification.realm <> 'Signum'
WITH classification

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 POSType
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

// 2. POSType_en node'u varsa atla, yoksa oluştur
MERGE (POSTypeEn:POSType_en {name: "POSType"})
ON CREATE SET
  POSTypeEn.id = id(POSTypeEn),
  POSTypeEn.canCopied = true,
  POSTypeEn.canDelete = false,
  POSTypeEn.isActive = true,
  POSTypeEn.isCanceled = false,
  POSTypeEn.isDeleted = false,
  POSTypeEn.isRoot = true,
  POSTypeEn.key = apoc.create.uuid(),
  POSTypeEn.labels = ['POSType_en'],
  POSTypeEn.language = 'en',
  POSTypeEn.realm = classification.realm

// Classification -> POSType_en ilişkisini oluştur (eğer yoksa)
MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSTypeEn)

WITH POSTypeEn, classification, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd") AS todayStr, localdatetime() AS now

// 3. Blocked Amount node'u varsa atla, yoksa oluştur
MERGE (POSType1:POSType {code: "Blocked Amount", language: "en"})
ON CREATE SET
  POSType1.id = id(POSType1),
  POSType1.canDelete = true,
  POSType1.canDisplay = true,
  POSType1.isActive = true,
  POSType1.isCanceled = false,
  POSType1.isDeleted = false,
  POSType1.name = 'Blocked Amount',
  POSType1.owner = 'user1',
  POSType1.language = 'en',
  POSType1.labels = ['POSType'],
  POSType1.code = 'Blocked Amount',
  POSType1.key = apoc.create.uuid(),
  POSType1.trId = apoc.create.uuid(),
  POSType1.createdAt = now,
  POSType1.updatedAt = now,
  POSType1.createdAtDate = todayStr,
  POSType1.updatedAtDate = todayStr

// POSType_en -> POSType1 ilişkisi
MERGE (POSTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType1)

WITH POSTypeEn, classification, todayStr, now

// 4. Commission node'u varsa atla, yoksa oluştur
MERGE (POSType2:POSType {code: "Commission", language: "en"})
ON CREATE SET
  POSType2.id = id(POSType2),
  POSType2.canDelete = true,
  POSType2.canDisplay = true,
  POSType2.isActive = true,
  POSType2.isCanceled = false,
  POSType2.isDeleted = false,
  POSType2.name = 'Commission',
  POSType2.owner = 'user1',
  POSType2.language = 'en',
  POSType2.labels = ['POSType'],
  POSType2.code = 'Commission',
  POSType2.key = apoc.create.uuid(),
  POSType2.trId = apoc.create.uuid(),
  POSType2.createdAt = now,
  POSType2.updatedAt = now,
  POSType2.createdAtDate = todayStr,
  POSType2.updatedAtDate = todayStr

// POSType_en -> POSType2 ilişkisi
MERGE (POSTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType2)

// Blocked Amount and Commission node'u varsa atla, yoksa oluştur
MERGE (POSType3:POSType {code: "Blocked Amount and Commission", language: "en"})
ON CREATE SET
  POSType3.id = id(POSType3),
  POSType3.canDelete = true,
  POSType3.canDisplay = true,
  POSType3.isActive = true,
  POSType3.isCanceled = false,
  POSType3.isDeleted = false,
  POSType3.name = 'Blocked Amount and Commission',
  POSType3.owner = 'user1',
  POSType3.language = 'en',
  POSType3.labels = ['POSType'],
  POSType3.code = 'Blocked Amount and Commission',
  POSType3.key = apoc.create.uuid(),
  POSType3.trId = apoc.create.uuid(),
  POSType3.createdAt = now,
  POSType3.updatedAt = now,
  POSType3.createdAtDate = todayStr,
  POSType3.updatedAtDate = todayStr

// POSType_en -> POSType3 ilişkisi
MERGE (POSTypeEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType3)


// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (POSTypeTr:POSType_tr {name: "POSType"})
ON CREATE SET
  POSTypeTr.id = id(POSTypeTr),
  POSTypeTr.canCopied = true,
  POSTypeTr.canDelete = false,
  POSTypeTr.isActive = true,
  POSTypeTr.isCanceled = false,
  POSTypeTr.isDeleted = false,
  POSTypeTr.isRoot = true,
  POSTypeTr.key = apoc.create.uuid(),
  POSTypeTr.labels = ['POSType_tr'],
  POSTypeTr.language = 'tr',
  POSTypeTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSTypeTr)

WITH classification, POSTypeTr, todayStr, now

MERGE (POSType1:POSType {code: "Blocked Amount", language: "tr"})
ON CREATE SET
  POSType1.id = id(POSType1),
  POSType1.canDelete = true,
  POSType1.canDisplay = true,
  POSType1.isActive = true,
  POSType1.isCanceled = false,
  POSType1.isDeleted = false,
  POSType1.name = 'Blocked Amount',
  POSType1.owner = 'user1',
  POSType1.language = 'tr',
  POSType1.labels = ['POSType'],
  POSType1.code = 'Blocked Amount',
  POSType1.key = apoc.create.uuid(),
  POSType1.trId = apoc.create.uuid(),
  POSType1.createdAt = now,
  POSType1.updatedAt = now,
  POSType1.createdAtDate = todayStr,
  POSType1.updatedAtDate = todayStr

MERGE (POSTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType1)

WITH classification, POSTypeTr, todayStr, now

MERGE (POSType2:POSType {code: "Commission", language: "tr"})
ON CREATE SET
  POSType2.id = id(POSType2),
  POSType2.canDelete = true,
  POSType2.canDisplay = true,
  POSType2.isActive = true,
  POSType2.isCanceled = false,
  POSType2.isDeleted = false,
  POSType2.name = 'Commission',
  POSType2.owner = 'user1',
  POSType2.language = 'tr',
  POSType2.labels = ['POSType'],
  POSType2.code = 'Commission',
  POSType2.key = apoc.create.uuid(),
  POSType2.trId = apoc.create.uuid(),
  POSType2.createdAt = now,
  POSType2.updatedAt = now,
  POSType2.createdAtDate = todayStr,
  POSType2.updatedAtDate = todayStr

MERGE (POSTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType2)

MERGE (POSType3:POSType {code: "Blocked Amount and Commission", language: "tr"})
ON CREATE SET
  POSType3.id = id(POSType3),
  POSType3.canDelete = true,
  POSType3.canDisplay = true,
  POSType3.isActive = true,
  POSType3.isCanceled = false,
  POSType3.isDeleted = false,
  POSType3.name = 'Blocked Amount and Commission',
  POSType3.owner = 'user1',
  POSType3.language = 'tr',
  POSType3.labels = ['POSType'],
  POSType3.code = 'Blocked Amount and Commission',
  POSType3.key = apoc.create.uuid(),
  POSType3.trId = apoc.create.uuid(),
  POSType3.createdAt = now,
  POSType3.updatedAt = now,
  POSType3.createdAtDate = todayStr,
  POSType3.updatedAtDate = todayStr

MERGE (POSTypeTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(POSType3)

    `;

    await this.neo4jService.write(cypher2);

    const cypher3 = `
      // 1. realm'i 'Signum' olmayan Classification node'unu bul
MATCH (classification:Classification)
WHERE classification.realm <> 'Signum'
WITH classification

// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵
// 🔹 Budget
// 🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵

// 2. Budget_en node'u varsa atla, yoksa oluştur
MERGE (BudgetEn:Budget_en {name: "Budget"})
ON CREATE SET
  BudgetEn.id = id(BudgetEn),
  BudgetEn.canCopied = true,
  BudgetEn.canDelete = false,
  BudgetEn.isActive = true,
  BudgetEn.isCanceled = false,
  BudgetEn.isDeleted = false,
  BudgetEn.isRoot = true,
  BudgetEn.key = apoc.create.uuid(),
  BudgetEn.labels = ['Budget_en'],
  BudgetEn.language = 'en',
  BudgetEn.realm = classification.realm

// Classification -> Budget_en ilişkisini oluştur (eğer yoksa)
MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BudgetEn)

WITH BudgetEn, classification, apoc.date.format(timestamp(), "ms", "yyyy-MM-dd") AS todayStr, localdatetime() AS now

// 3. Dues node'u varsa atla, yoksa oluştur
MERGE (Budget1:Budget {code: "1", language: "en"})
ON CREATE SET
  Budget1.id = id(Budget1),
  Budget1.canDelete = true,
  Budget1.canDisplay = true,
  Budget1.isActive = true,
  Budget1.isCanceled = false,
  Budget1.isDeleted = false,
  Budget1.name = 'Dues',
  Budget1.owner = 'user1',
  Budget1.language = 'en',
  Budget1.labels = ['Budget'],
  Budget1.code = '1',
  Budget1.key = apoc.create.uuid(),
  Budget1.trId = apoc.create.uuid(),
  Budget1.createdAt = now,
  Budget1.updatedAt = now,
  Budget1.createdAtDate = todayStr,
  Budget1.updatedAtDate = todayStr

// Budget_en -> Budget1 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget1)

WITH BudgetEn, classification, todayStr, now

// 4. Other node'u varsa atla, yoksa oluştur
MERGE (Budget2:Budget {code: "2", language: "en"})
ON CREATE SET
  Budget2.id = id(Budget2),
  Budget2.canDelete = true,
  Budget2.canDisplay = true,
  Budget2.isActive = true,
  Budget2.isCanceled = false,
  Budget2.isDeleted = false,
  Budget2.name = 'Other',
  Budget2.owner = 'user1',
  Budget2.language = 'en',
  Budget2.labels = ['Budget'],
  Budget2.code = '2',
  Budget2.key = apoc.create.uuid(),
  Budget2.trId = apoc.create.uuid(),
  Budget2.createdAt = now,
  Budget2.updatedAt = now,
  Budget2.createdAtDate = todayStr,
  Budget2.updatedAtDate = todayStr

// Budget_en -> Budget2 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget2)

// Fuel node'u varsa atla, yoksa oluştur
MERGE (Budget3:Budget {code: "3", language: "en"})
ON CREATE SET
  Budget3.id = id(Budget3),
  Budget3.canDelete = true,
  Budget3.canDisplay = true,
  Budget3.isActive = true,
  Budget3.isCanceled = false,
  Budget3.isDeleted = false,
  Budget3.name = 'Fuel',
  Budget3.owner = 'user1',
  Budget3.language = 'en',
  Budget3.labels = ['Budget'],
  Budget3.code = '3',
  Budget3.key = apoc.create.uuid(),
  Budget3.trId = apoc.create.uuid(),
  Budget3.createdAt = now,
  Budget3.updatedAt = now,
  Budget3.createdAtDate = todayStr,
  Budget3.updatedAtDate = todayStr

// Budget_en -> Budget3 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget3)


// Carry-Over and Advance Establishment node'u varsa atla, yoksa oluştur
MERGE (Budget4:Budget {code: "4", language: "en"})
ON CREATE SET
  Budget4.id = id(Budget4),
  Budget4.canDelete = true,
  Budget4.canDisplay = true,
  Budget4.isActive = true,
  Budget4.isCanceled = false,
  Budget4.isDeleted = false,
  Budget4.name = 'Carry-Over and Advance Establishment',
  Budget4.owner = 'user1',
  Budget4.language = 'en',
  Budget4.labels = ['Budget'],
  Budget4.code = '4',
  Budget4.key = apoc.create.uuid(),
  Budget4.trId = apoc.create.uuid(),
  Budget4.createdAt = now,
  Budget4.updatedAt = now,
  Budget4.createdAtDate = todayStr,
  Budget4.updatedAtDate = todayStr

// Budget_en -> Budget4 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget4)


// Advance-Establishment node'u varsa atla, yoksa oluştur
MERGE (Budget5:Budget {code: "5", language: "en"})
ON CREATE SET
  Budget5.id = id(Budget5),
  Budget5.canDelete = true,
  Budget5.canDisplay = true,
  Budget5.isActive = true,
  Budget5.isCanceled = false,
  Budget5.isDeleted = false,
  Budget5.name = 'Advance-Establishment',
  Budget5.owner = 'user1',
  Budget5.language = 'en',
  Budget5.labels = ['Budget'],
  Budget5.code = '5',
  Budget5.key = apoc.create.uuid(),
  Budget5.trId = apoc.create.uuid(),
  Budget5.createdAt = now,
  Budget5.updatedAt = now,
  Budget5.createdAtDate = todayStr,
  Budget5.updatedAtDate = todayStr

// Budget_en -> Budget5 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget5)


// Advance-Investment node'u varsa atla, yoksa oluştur
MERGE (Budget6:Budget {code: "6", language: "en"})
ON CREATE SET
  Budget6.id = id(Budget6),
  Budget6.canDelete = true,
  Budget6.canDisplay = true,
  Budget6.isActive = true,
  Budget6.isCanceled = false,
  Budget6.isDeleted = false,
  Budget6.name = 'Advance-Investment',
  Budget6.owner = 'user1',
  Budget6.language = 'en',
  Budget6.labels = ['Budget'],
  Budget6.code = '6',
  Budget6.key = apoc.create.uuid(),
  Budget6.trId = apoc.create.uuid(),
  Budget6.createdAt = now,
  Budget6.updatedAt = now,
  Budget6.createdAtDate = todayStr,
  Budget6.updatedAtDate = todayStr

// Budget_en -> Budget6 ilişkisi
MERGE (BudgetEn)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget6)

// 🔴🔴🔴 türkçe node

WITH classification, todayStr, now

MERGE (BudgetTr:Budget_tr {name: "Budget"})
ON CREATE SET
  BudgetTr.id = id(BudgetTr),
  BudgetTr.canCopied = true,
  BudgetTr.canDelete = false,
  BudgetTr.isActive = true,
  BudgetTr.isCanceled = false,
  BudgetTr.isDeleted = false,
  BudgetTr.isRoot = true,
  BudgetTr.key = apoc.create.uuid(),
  BudgetTr.labels = ['Budget_tr'],
  BudgetTr.language = 'tr',
  BudgetTr.realm = classification.realm

MERGE (classification)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(BudgetTr)

WITH classification, BudgetTr, todayStr, now

MERGE (Budget1:Budget {code: "1", language: "tr"})
ON CREATE SET
  Budget1.id = id(Budget1),
  Budget1.canDelete = true,
  Budget1.canDisplay = true,
  Budget1.isActive = true,
  Budget1.isCanceled = false,
  Budget1.isDeleted = false,
  Budget1.name = 'Dues',
  Budget1.owner = 'user1',
  Budget1.language = 'tr',
  Budget1.labels = ['Budget'],
  Budget1.code = '1',
  Budget1.key = apoc.create.uuid(),
  Budget1.trId = apoc.create.uuid(),
  Budget1.createdAt = now,
  Budget1.updatedAt = now,
  Budget1.createdAtDate = todayStr,
  Budget1.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget1)

WITH classification, BudgetTr, todayStr, now

MERGE (Budget2:Budget {code: "2", language: "tr"})
ON CREATE SET
  Budget2.id = id(Budget2),
  Budget2.canDelete = true,
  Budget2.canDisplay = true,
  Budget2.isActive = true,
  Budget2.isCanceled = false,
  Budget2.isDeleted = false,
  Budget2.name = 'Other',
  Budget2.owner = 'user1',
  Budget2.language = 'tr',
  Budget2.labels = ['Budget'],
  Budget2.code = '2',
  Budget2.key = apoc.create.uuid(),
  Budget2.trId = apoc.create.uuid(),
  Budget2.createdAt = now,
  Budget2.updatedAt = now,
  Budget2.createdAtDate = todayStr,
  Budget2.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget2)

MERGE (Budget3:Budget {code: "3", language: "tr"})
ON CREATE SET
  Budget3.id = id(Budget3),
  Budget3.canDelete = true,
  Budget3.canDisplay = true,
  Budget3.isActive = true,
  Budget3.isCanceled = false,
  Budget3.isDeleted = false,
  Budget3.name = 'Fuel',
  Budget3.owner = 'user1',
  Budget3.language = 'tr',
  Budget3.labels = ['Budget'],
  Budget3.code = '3',
  Budget3.key = apoc.create.uuid(),
  Budget3.trId = apoc.create.uuid(),
  Budget3.createdAt = now,
  Budget3.updatedAt = now,
  Budget3.createdAtDate = todayStr,
  Budget3.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget3)

MERGE (Budget4:Budget {code: "4", language: "tr"})
ON CREATE SET
  Budget4.id = id(Budget4),
  Budget4.canDelete = true,
  Budget4.canDisplay = true,
  Budget4.isActive = true,
  Budget4.isCanceled = false,
  Budget4.isDeleted = false,
  Budget4.name = 'Carry-Over and Advance Establishment',
  Budget4.owner = 'user1',
  Budget4.language = 'tr',
  Budget4.labels = ['Budget'],
  Budget4.code = '4',
  Budget4.key = apoc.create.uuid(),
  Budget4.trId = apoc.create.uuid(),
  Budget4.createdAt = now,
  Budget4.updatedAt = now,
  Budget4.createdAtDate = todayStr,
  Budget4.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget4)

MERGE (Budget5:Budget {code: "5", language: "tr"})
ON CREATE SET
  Budget5.id = id(Budget5),
  Budget5.canDelete = true,
  Budget5.canDisplay = true,
  Budget5.isActive = true,
  Budget5.isCanceled = false,
  Budget5.isDeleted = false,
  Budget5.name = 'Advance-Establishment',
  Budget5.owner = 'user1',
  Budget5.language = 'tr',
  Budget5.labels = ['Budget'],
  Budget5.code = '5',
  Budget5.key = apoc.create.uuid(),
  Budget5.trId = apoc.create.uuid(),
  Budget5.createdAt = now,
  Budget5.updatedAt = now,
  Budget5.createdAtDate = todayStr,
  Budget5.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget5)

MERGE (Budget6:Budget {code: "6", language: "tr"})
ON CREATE SET
  Budget6.id = id(Budget6),
  Budget6.canDelete = true,
  Budget6.canDisplay = true,
  Budget6.isActive = true,
  Budget6.isCanceled = false,
  Budget6.isDeleted = false,
  Budget6.name = 'Advance-Investment',
  Budget6.owner = 'user1',
  Budget6.language = 'tr',
  Budget6.labels = ['Budget'],
  Budget6.code = '6',
  Budget6.key = apoc.create.uuid(),
  Budget6.trId = apoc.create.uuid(),
  Budget6.createdAt = now,
  Budget6.updatedAt = now,
  Budget6.createdAtDate = todayStr,
  Budget6.updatedAtDate = todayStr

MERGE (BudgetTr)-[:PARENT_OF {isDeleted:false, isCanceled:false} ]->(Budget6)

    `;

    await this.neo4jService.write(cypher3);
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
