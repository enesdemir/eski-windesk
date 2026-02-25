import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { v4 as uuidv4 } from 'uuid';

function generateUuid() {
  return uuidv4();
}


@Injectable()
@Migration({
  id: '027',
  name: 'add_complaint_workflow_to_task_workflpw_system',
  description: 'Add_complaint_workflow_to_task_workflpw_system',
  timestamp: '2026-01-13T08:57:42.373Z'
})
export class AddComplaintWorkflowToTaskWorkflpwSystemMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}  
  
  async up(): Promise<void> {
      try {
     
         let workflowsNodeCypher = `match (n:WorkFlows {isDeleted:false, isCanceled:false}) 
           where n.realm is not null and n.realm <> "Signum" return n`; 
         const workFlowsNode =  await this.neo4jService.write(workflowsNodeCypher);

         let tanent = workFlowsNode.records?.[0]?._fields?.[0]?.properties?.realm;
       

         const workFlowNode = await this.neo4jService.createNode(
           {
             canCopied: true,
             canDelete: false,
             code: 'Complaint1',
             default: false,
             isActive: true,
             isDeleted: false,
             isCanceled: false,
             isRoot:true,
             key: generateUuid(),
             name: 'Complaint WorkFlow',
             referenceId: "",
             tanent
           },
           ['WorkFlow'],
         );
         let cypher = `MATCH (wf:WorkFlow {isDeleted:false, isCanceled:false}) where id(wf)=${workFlowNode.identity.low}
         set wf.referenceId = ${workFlowNode.identity.low} `;
          await this.neo4jService.write(cypher);
   
         await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode?.records?.[0]?._fields?.[0]?.identity?.low);
   
         const workingNode = await this.neo4jService.createNode(
           {
             canDelete: false,
             isDeleted: false,
             isCanceled: false,
             name: 'Working',
             isActive: true,
             key: generateUuid(),
             referenceId: "",
             tanent
           },
           ['WorkingStates', 'MainState'],
         );

        cypher = `MATCH (wf:MainState {isDeleted:false, isCanceled:false}) where id(wf)=${workingNode.identity.low}
         set wf.referenceId = ${workingNode.identity.low} `;
          await this.neo4jService.write(cypher);
   
         const doneNode = await this.neo4jService.createNode(
           {
             canDelete: false,
             isDeleted: false,
             isCanceled: false,
             name: 'Done',
             isActive: true,
             key: generateUuid(),
             referenceId: "",
             tanent
           },
           ['DoneStates', 'MainState'],
         );
            cypher = `MATCH (wf:MainState {isDeleted:false, isCanceled:false}) where id(wf)=${doneNode.identity.low}
         set wf.referenceId = ${doneNode.identity.low} `;
          await this.neo4jService.write(cypher);
   
         const deferredNode = await this.neo4jService.createNode(
           {
             canDelete: false,
             isDeleted: false,
             isCanceled: false,
             name: 'Deferred',
             isActive: true,
             key: generateUuid(),
             referenceId: "",
             tanent
           },
           ['DeferredStates', 'MainState'],
         );
         cypher = `MATCH (wf:MainState {isDeleted:false, isCanceled:false}) where id(wf)=${deferredNode.identity.low}
         set wf.referenceId = ${deferredNode.identity.low} `;
          await this.neo4jService.write(cypher);
   
         const cancelledNode = await this.neo4jService.createNode(
           {
             canDelete: false,
             isDeleted: false,
             isCanceled: false,
             name: 'Cancelled',
             isActive: "true",
             key: generateUuid(),
             referenceId: "",
             tanent
           },
           ['CancelledStates', 'MainState'],
         );

            cypher = `MATCH (wf:MainState {isDeleted:false, isCanceled:false}) where id(wf)=${cancelledNode.identity.low}
         set wf.referenceId = ${cancelledNode.identity.low} `;
          await this.neo4jService.write(cypher);
   
         await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
         await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
         await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
         await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);
   
   
         const mainWorkFlows = await this.neo4jService.findChildrensByIdAndFilters(
           workFlowsNode?.records?.[0]?._fields?.[0]?.identity?.low,
           [Neo4jLabelEnum.WORKFLOWS],
           { isDeleted: false, isCanceled: false},
           [Neo4jLabelEnum.WORKFLOW],
           { isDeleted: false, isCanceled: false },
           RelationName.PARENT_OF,
           { isDeleted: false, isCanceled: false },
           1,
         );
         let cypherTaskTypes = `MATCH (tt:TaskTypes {isDeleted:false, isCanceled:false}) where tt.realm <> "Signum" RETURN id(tt)`;
         const taskTypesNode =  await this.neo4jService.read(cypherTaskTypes);
         if (mainWorkFlows.length > 0) {
           for (let item of mainWorkFlows){
             if (item.get('children').properties.code == 'Complaint1') {
               const taskTemplate = await this.neo4jService.findChildrensByIdAndFilters(
                  taskTypesNode?.records?.[0]?._fields?.[0]?.low,
                 [Neo4jLabelEnum.TASK_TYPES],
                 { isDeleted: false, isCanceled: false},
                 [Neo4jLabelEnum.TASK_TYPE],
                 { isDeleted: false, isCanceled: false, code: 'Complaint001' },
                 RelationName.PARENT_OF,
                 { isDeleted: false, isCanceled: false },
                 2,
               );
               if (taskTemplate?.length > 0) {
                 await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                   taskTemplate[0].get('children').identity.low,
                   taskTemplate[0].get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   item.get('children').identity.low,
                   item.get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   RelationName.DEPENDED_ON,
                   {
                     isDeleted: false,
                     isCanceled: false,
                     taskTemplateType: taskTemplate[0].get('children').properties.type,
                   },
                   RelationDirection.RIGHT,
                 );
                 //tr
                 await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                   taskTemplate[1].get('children').identity.low,
                   taskTemplate[1].get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   item.get('children').identity.low,
                   item.get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   RelationName.DEPENDED_ON,
                   {
                     isDeleted: false,
                     isCanceled: false,
                     taskTemplateType: taskTemplate[0].get('children').properties.type,
                   },
                   RelationDirection.RIGHT,
                 );
                 await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                   taskTemplate[2].get('children').identity.low,
                   taskTemplate[2].get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   item.get('children').identity.low,
                   item.get('children').labels,
                   { isDeleted: false, isCanceled: false },
                   RelationName.DEPENDED_ON,
                   {
                     isDeleted: false,
                     isCanceled: false,
                     taskTemplateType: taskTemplate[0].get('children').properties.type,
                   },
                   RelationDirection.RIGHT,
                 );
               }
             }
           }
         }
         return workFlowsNode;
       } catch (error) {
         throw new HttpException(error, 500);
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