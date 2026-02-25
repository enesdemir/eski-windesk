import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '010',
  name: 'AddAllLangsIssueTypeClassToOtherServiceNode',
  description: 'Add all languages issue type class to other service node for tr, en, and ar languages (excludes Signum realm)',
  timestamp: '2025-07-09T12:16:00.000Z'
})
export class AddAllLangsIssueTypeClassToOtherServiceNodeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
WITH apoc.create.uuid() AS UID1, apoc.create.uuid() AS UID2
match(n1:Classification {isDeleted:false } )-[:PARENT_OF {isDeleted:false}]->(m1:IssueRequestType_tr {isDeleted:false}) where n1.realm <> 'Signum'

optional match(n1)-[:PARENT_OF]->(m1)-[:OTHER_SYSTEM_UPDATE {isDeleted:false}]->(k1:Yys {isDeleted:false}) with n1,m1,k1,UID1,UID2 where k1 is null 
  merge (new1:Yys:Virtual {key: UID1,
    uid: UID2,
    canDelete : true,
    isDeleted : false,
    isCanceled : false, 
    createdAt:localdatetime(),
    updatedAt:localdatetime(),
    name: "windesk-yys istek türü",
    referenceId: "-",
    referenceLabel: ["Yys"],
    url: "WINTEGRATION_YYS_ADD_REQUEST_TYPE_URL",
    urlType: "POST" })

MERGE (m1)-[rel1:OTHER_SYSTEM_UPDATE]->(new1)
SET rel1.isDeleted = false,
    rel1.isCanceled = false    

WITH apoc.create.uuid() AS UID3, apoc.create.uuid() AS UID4
match(n2:Classification {isDeleted:false } )-[:PARENT_OF {isDeleted:false}]->(m2:IssueRequestType_en {isDeleted:false}) where n2.realm <> 'Signum'

optional match(n2)-[:PARENT_OF]->(m2)-[:OTHER_SYSTEM_UPDATE {isDeleted:false}]->(k2:Yys {isDeleted:false}) with n2,m2,k2,UID3,UID4 where k2 is null 
  merge (new2:Yys:Virtual {key: UID3,
    uid: UID4,
    canDelete : true,
    isDeleted : false,
    isCanceled : false, 
    createdAt:localdatetime(),
    updatedAt:localdatetime(),
    name: "windesk-yys request type",
    referenceId: "-",
    referenceLabel: ["Yys"],
    url: "WINTEGRATION_YYS_ADD_REQUEST_TYPE_URL",
    urlType: "POST" })

MERGE (m2)-[rel2:OTHER_SYSTEM_UPDATE]->(new2)
SET rel2.isDeleted = false,
    rel2.isCanceled = false    



WITH apoc.create.uuid() AS UID5, apoc.create.uuid() AS UID6
match(n3:Classification {isDeleted:false } )-[:PARENT_OF {isDeleted:false}]->(m3:IssueRequestType_ar {isDeleted:false})  where n3.realm <> 'Signum'

optional match(n3)-[:PARENT_OF]->(m3)-[:OTHER_SYSTEM_UPDATE {isDeleted:false}]->(k3:Yys {isDeleted:false}) with n3,m3,k3,UID5,UID6 where k3 is null 
  merge (new3:Yys:Virtual {key: UID5,
    uid: UID6,
    canDelete : true,
    isDeleted : false,
    isCanceled : false, 
    createdAt:localdatetime(),
    updatedAt:localdatetime(),
    name: "windesk-yys request type",
    referenceId: "-",
    referenceLabel: ["Yys"],
    url: "WINTEGRATION_YYS_ADD_REQUEST_TYPE_URL",
    urlType: "POST" })

MERGE (m3)-[rel3:OTHER_SYSTEM_UPDATE]->(new3)
SET rel3.isDeleted = false,
    rel3.isCanceled = false  
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:Classification {isDeleted:false})-[:PARENT_OF]->(m:IssueRequestType_tr)-[rel:OTHER_SYSTEM_UPDATE]->(yys:Yys:Virtual)
      WHERE n.realm <> 'Signum' AND yys.name = "windesk-yys istek türü"
      DELETE rel, yys

      MATCH (n:Classification {isDeleted:false})-[:PARENT_OF]->(m:IssueRequestType_en)-[rel:OTHER_SYSTEM_UPDATE]->(yys:Yys:Virtual)
      WHERE n.realm <> 'Signum' AND yys.name = "windesk-yys request type"
      DELETE rel, yys

      MATCH (n:Classification {isDeleted:false})-[:PARENT_OF]->(m:IssueRequestType_ar)-[rel:OTHER_SYSTEM_UPDATE]->(yys:Yys:Virtual)
      WHERE n.realm <> 'Signum' AND yys.name = "windesk-yys request type"
      DELETE rel, yys
    `);
  }
} 