import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { TaskType } from 'src/task-type/entities/task-type.entity';

@Injectable()
@Migration({
  id: '025',
  name: 'add_isIdentity_Card_task_property_to_additional_support_taskType',
  description: 'Add_isIdentity_Card_task_property_to_additional_support_taskType',
  timestamp: '2026-01-12T07:20:10.615Z'
})
export class AddIsidentityCardTaskPropertyToAdditionalSupportTasktypeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    let addCypher;
       let createNode;
       const mainNodeTRCypher= "match(n:TaskType {code:'AdditionalSupport001'}) where n.language='tr'  return id(n)"
       const mainNodeTR = await this.neo4jService.read(mainNodeTRCypher)
       const mainNodeENCypher= "match(n:TaskType {code:'AdditionalSupport001'}) where n.language='en'  return id(n)"
       const mainNodeEN = await this.neo4jService.read(mainNodeENCypher)
       const mainNodeARCypher= "match(n:TaskType {code:'AdditionalSupport001'}) where n.language='ar'  return id(n)"
       const mainNodeAR = await this.neo4jService.read(mainNodeARCypher)
       if (mainNodeTR?.records?.length>0) {
          createNode = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'Kimlik Kartı Basım Görevi',
             variableName: 'isIdentityCardTask',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
         await this.neo4jService.addRelations (createNode.identity.low,
           mainNodeTR?.records?.[0]?._fields?.[0]?.low)
         
       }
       if (mainNodeEN?.records?.length>0) {
         createNode = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'Identity Card Printing Task',
             variableName: 'isIdentityCardTask',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
         await this.neo4jService.addRelations (createNode.identity.low,
           mainNodeEN?.records?.[0]?._fields?.[0]?.low)
         
       }
       if (mainNodeAR?.records?.length>0) {
          createNode = await this.neo4jService.createNode(
           {
             ...new TaskType(),
              language: 'ar',
             name: 'مهمة طباعة بطاقات الهوية',
             variableName: 'isIdentityCardTask',
             type: 'prop',
            },
           ['TaskTypeProperty'],
         );
         await this.neo4jService.addRelations (createNode.identity.low,
           mainNodeAR?.records?.[0]?._fields?.[0]?.low)
       }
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