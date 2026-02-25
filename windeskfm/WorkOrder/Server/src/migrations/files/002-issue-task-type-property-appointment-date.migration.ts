import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '002',
  name: 'IssueTaskTypePropertyAppointmentDate',
  description: 'Add appointment date property to Issue001 task type',
  timestamp: '2025-07-09T12:08:00.000Z'
})
export class IssueTaskTypePropertyAppointmentDateMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
WITH apoc.create.uuid() AS UID1
MATCH (n:TaskType)
WHERE n.code = "Issue001" AND n.language = "en"

OPTIONAL MATCH (n)-[:PARENT_OF]->(existingNode:TaskTypeProperty {variableName: "appointmentDate"})

WITH n, existingNode, UID1
WHERE existingNode IS NULL

MERGE (newNode1:TaskTypeProperty {
  canDelete: true,
  canDisplay: true,
  createdAt: localdatetime(),
  createdAtDate: toString(date()),
  isActive: true,
  isCanceled: false,
  isDeleted: false,
  key: UID1,
  language: "en",
  name: "appointment date",
  owner: "user1",
  trId: "tr_" + UID1,
  type: "prop",
  updatedAt: localdatetime(),
  updatedAtDate: toString(date()),
  variableName: "appointmentDate"
})

MERGE (n)-[rel1:PARENT_OF]->(newNode1)
SET rel1.isDeleted = false,
    rel1.isCanceled = false

WITH apoc.create.uuid() AS UID2
MATCH (m:TaskType)
WHERE m.code = "Issue001" AND m.language = "tr"

OPTIONAL MATCH (m)-[:PARENT_OF]->(existingNode:TaskTypeProperty {variableName: "appointmentDate"})

WITH m, existingNode, UID2
WHERE existingNode IS NULL

MERGE (newNode2:TaskTypeProperty {
  canDelete: true,
  canDisplay: true,
  createdAt: localdatetime(),
  createdAtDate: toString(date()),
  isActive: true,
  isCanceled: false,
  isDeleted: false,
  key: UID2,
  language: "tr",
  name: "randevu tarihi",
  owner: "user1",
  trId: "tr_" + UID2,
  type: "prop",
  updatedAt: localdatetime(),
  updatedAtDate: toString(date()),
  variableName: "appointmentDate"
})

MERGE (m)-[rel2:PARENT_OF]->(newNode2)
SET rel2.isDeleted = false,
    rel2.isCanceled = false
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:TaskType {code: "Issue001"})-[rel:PARENT_OF]->(prop:TaskTypeProperty {variableName: "appointmentDate"})
      DELETE rel, prop
    `);
  }
} 