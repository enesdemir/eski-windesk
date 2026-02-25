import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { TaskType } from 'src/task-type/entities/task-type.entity';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { lang } from 'moment';

@Injectable()
@Migration({
  id: '026',
  name: 'add complaint task type to workorder task system',
  description: 'Add Complaint Task Type To Workorder Task System',
  timestamp: '2026-01-13T07:30:33.528Z'
})
export class AddComplaintTaskTypeToWorkorderTaskSystemMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    try {
         const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
           [Neo4jLabelEnum.TASK_TYPE + '_tr'],
           { isDeleted: false, isCanceled: false, language: 'tr'},
           [],
         );
         const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
           [Neo4jLabelEnum.TASK_TYPE + '_en'],
           { isDeleted: false, isCanceled: false, language: 'en'},
           [],
         );
         const taskTypesNodeAr = await this.neo4jService.findByLabelAndFilters(
           [Neo4jLabelEnum.TASK_TYPE + '_ar'],
           { isDeleted: false, isCanceled: false, language: 'ar'},
           [],
         );
   
         /// task type
         const taskTypeNode1EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             type: 'Complaint',
             code: 'Complaint001',
             name: 'Complaint Task Type',
             language: 'en',
           },
           ['TaskType'],
         );
   
         const taskTypeNode1TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             type: 'Complaint',
             code: 'Complaint001',
             name: 'Şikayet Task Türü',
             language: 'tr',
           },
           ['TaskType'],
         );
         const taskTypeNode1AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             type: 'Complaint',
             code: 'Complaint001',
             name: 'Complaint Task Type',
             language: 'ar',
           },
           ['TaskType'],
         );
   
         await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
         await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);
         await this.neo4jService.addRelations(taskTypeNode1AR.identity.low, taskTypesNodeAr[0].get('n').identity.low);
   
         /// En properties
         const taskTypePropertyNode1EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'name',
             variableName: 'name',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode8EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'description',
             variableName: 'description',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode10EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'tag',
             variableName: 'tag',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
        
         const taskTypePropertyNode16EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'time zone',
             variableName: 'timeZone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );

          const taskTypePropertyNode50EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'phone',
             variableName: 'phone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
        
   
         await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode50EN.identity.low, taskTypeNode1EN.identity.low);
   
         // relin
         const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'templated by',
             variableName: 'templatedBy',
             type: 'relIn',
             relParentNodeLabel: 'TaskTypes',
             relNodeLabel: 'TaskType',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'note',
             variableName: 'note',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             nodePropArray: ['noteDate'],
             relatedNode: ['user'],
             relNodeLabel: 'Note',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'effort',
             variableName: 'effort',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             relNodeLabel: 'Effort',
             nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
             relatedNode: ['user'],
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'depended on',
             variableName: 'depended_on',
             type: 'relIn',
             relParentNodeLabel: 'WorkFlows',
             relNodeLabel: 'WorkFlow',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
        
         const taskTypeRelationPropertyNode41EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'additional support request type',
             variableName: 'additionalSupportRequestType',
             type: 'relIn',
             relParentNodeLabel: 'Classification',
           },
           ['TaskTypeProperty'],
         );

         let reqTypeEN = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE + '_en'],
          { isDeleted: false, isCanceled: false, language: 'en' },
          [],
         );
   
         await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
           taskTypeRelationPropertyNode41EN.identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           reqTypeEN?.[0].get('n').identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           RelationName.CLASSIFIED_BY,
           { isDeleted: false, isCanceled: false },
           RelationDirection.RIGHT,
         );
   
       

         await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode41EN.identity.low, taskTypeNode1EN.identity.low);
   
   
         // relation properties (in other databases)
         const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'created by',
             variableName: 'createdBy',
             type: 'relOut',
             multiLabel: false,
             uniqueRel: true,
             foreignUrl: 'USER_URL',
             urlType: 'GET',
             relParentNodeLabel: 'UserMain', 
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
        
   
         const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'requested spaces',
             variableName: 'requestedSpaces',
             type: 'relOut',
             foreignUrl: 'GET_STRUCTURE_URL',
             multiLabel: true,
             urlType: 'POST',
             kafkaEvent: 'createSpaceRelation',
             uniqueRel: true,
             relParentNodeLabel: 'FacilityStructureMain',
             relNodeLabel: 'Space',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'requested by',
             variableName: 'requestedBy',
             type: 'relOut',
             foreignUrl: 'USER_URL',
             multiLabel: false,
             urlType: 'GET',
             uniqueRel: true,
             relParentNodeLabel: 'UserMain',
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
   
         const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'en',
             name: 'attached documents',
             variableName: 'attachedDocuments',
             type: 'relOut',
             foreignUrl: 'MINIO_URL',
             multiLabel: false,
             isFile: true,
             urlType: 'POST',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode1EN.identity.low,
           taskTypeNode1EN.identity.low,
         );
       
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode5EN.identity.low,
           taskTypeNode1EN.identity.low,
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode11EN.identity.low,
           taskTypeNode1EN.identity.low,
         );
   
      
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode14EN.identity.low,
           taskTypeNode1EN.identity.low,
         );

   
         /// TR properties
         const taskTypePropertyNode1TR= await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'ad',
             variableName: 'name',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode8TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'açıklama',
             variableName: 'description',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode10TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'etiket',
             variableName: 'tag',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
        
         const taskTypePropertyNode16TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'saat dilimi',
             variableName: 'timeZone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );

          const taskTypePropertyNode50TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'telefon',
             variableName: 'phone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
        
   

         await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode50TR.identity.low, taskTypeNode1TR.identity.low);
   
         // relin
         const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'şablon',
             variableName: 'templatedBy',
             type: 'relIn',
             relParentNodeLabel: 'TaskTypes',
             relNodeLabel: 'TaskType',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'not',
             variableName: 'note',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             nodePropArray: ['noteDate'],
             relatedNode: ['user'],
             relNodeLabel: 'Note',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'efor',
             variableName: 'effort',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             relNodeLabel: 'Effort',
             nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
             relatedNode: ['user'],
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'bağlı',
             variableName: 'depended_on',
             type: 'relIn',
             relParentNodeLabel: 'WorkFlows',
             relNodeLabel: 'WorkFlow',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
        
         const taskTypeRelationPropertyNode41TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'ek hizmet istek türü',
             variableName: 'additionalSupportRequestType',
             type: 'relIn',
             relParentNodeLabel: 'Classification',
           },
           ['TaskTypeProperty'],
         );

         let reqTypeTR = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE + '_tr'],
          { isDeleted: false, isCanceled: false, language: 'tr' },
          [],
         );
   
         await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
           taskTypeRelationPropertyNode41TR.identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           reqTypeTR?.[0].get('n').identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           RelationName.CLASSIFIED_BY,
           { isDeleted: false, isCanceled: false },
           RelationDirection.RIGHT,
         );
   
       

         await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode41TR.identity.low, taskTypeNode1TR.identity.low);
   
   
         // relation properties (in other databases)
         const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'oluşturan',
             variableName: 'createdBy',
             type: 'relOut',
             multiLabel: false,
             uniqueRel: true,
             foreignUrl: 'USER_URL',
             urlType: 'GET',
             relParentNodeLabel: 'UserMain', 
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
        
   
         const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'istenen alanlar',
             variableName: 'requestedSpaces',
             type: 'relOut',
             foreignUrl: 'GET_STRUCTURE_URL',
             multiLabel: true,
             urlType: 'POST',
             kafkaEvent: 'createSpaceRelation',
             uniqueRel: true,
             relParentNodeLabel: 'FacilityStructureMain',
             relNodeLabel: 'Space',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'talep eden',
             variableName: 'requestedBy',
             type: 'relOut',
             foreignUrl: 'USER_URL',
             multiLabel: false,
             urlType: 'GET',
             uniqueRel: true,
             relParentNodeLabel: 'UserMain',
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
   
         const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'tr',
             name: 'ekli belgeler',
             variableName: 'attachedDocuments',
             type: 'relOut',
             foreignUrl: 'MINIO_URL',
             multiLabel: false,
             isFile: true,
             urlType: 'POST',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode1TR.identity.low,
           taskTypeNode1TR.identity.low,
         );
       
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode5TR.identity.low,
           taskTypeNode1TR.identity.low,
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode11TR.identity.low,
           taskTypeNode1TR.identity.low,
         );
   
      
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode14TR.identity.low,
           taskTypeNode1TR.identity.low,
         );


         //// AR  properties
         const taskTypePropertyNode1AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'name',
             variableName: 'name',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode8AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'description',
             variableName: 'description',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypePropertyNode10AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'tag',
             variableName: 'tag',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
   
        
         const taskTypePropertyNode16AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'time zone',
             variableName: 'timeZone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );

          const taskTypePropertyNode50AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'phone',
             variableName: 'phone',
             type: 'prop',
           },
           ['TaskTypeProperty'],
         );
        
   
         await this.neo4jService.addRelations(taskTypePropertyNode1AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode8AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode10AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode16AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypePropertyNode50AR.identity.low, taskTypeNode1AR.identity.low);
   
         // relin
         const taskTypeRelationPropertyNode24AR= await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'templated by',
             variableName: 'templatedBy',
             type: 'relIn',
             relParentNodeLabel: 'TaskTypes',
             relNodeLabel: 'TaskType',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode25AR= await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'note',
             variableName: 'note',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             nodePropArray: ['noteDate'],
             relatedNode: ['user'],
             relNodeLabel: 'Note',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
         const taskTypeRelationPropertyNode26AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'effort',
             variableName: 'effort',
             type: 'relIn',
             relParentNodeLabel: 'Task',
             relNodeLabel: 'Effort',
             nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
             relatedNode: ['user'],
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'depended on',
             variableName: 'depended_on',
             type: 'relIn',
             relParentNodeLabel: 'WorkFlows',
             relNodeLabel: 'WorkFlow',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
        
         const taskTypeRelationPropertyNode41AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'additional support request type',
             variableName: 'additionalSupportRequestType',
             type: 'relIn',
             relParentNodeLabel: 'Classification',
           },
           ['TaskTypeProperty'],
         );

         let reqTypeAR = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE + '_ar'],
          { isDeleted: false, isCanceled: false, language: 'ar' },
          [],
         );
   
         await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
           taskTypeRelationPropertyNode41AR.identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           reqTypeAR?.[0].get('n').identity.low,
           [],
           { isDeleted: false, isCanceled: false },
           RelationName.CLASSIFIED_BY,
           { isDeleted: false, isCanceled: false },
           RelationDirection.RIGHT,
         );
   
       

         await this.neo4jService.addRelations(taskTypeRelationPropertyNode24AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode25AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode26AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode14AR.identity.low, taskTypeNode1AR.identity.low);
         await this.neo4jService.addRelations(taskTypeRelationPropertyNode41AR.identity.low, taskTypeNode1AR.identity.low);
   
   
         // relation properties (in other databases)
         const taskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'created by',
             variableName: 'createdBy',
             type: 'relOut',
             multiLabel: false,
             uniqueRel: true,
             foreignUrl: 'USER_URL',
             urlType: 'GET',
             relParentNodeLabel: 'UserMain', 
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
        

         const taskTypeOtherRelationPropertyNode5AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'requested spaces',
             variableName: 'requestedSpaces',
             type: 'relOut',
             foreignUrl: 'GET_STRUCTURE_URL',
             multiLabel: true,
             urlType: 'POST',
             kafkaEvent: 'createSpaceRelation',
             uniqueRel: true,
             relParentNodeLabel: 'FacilityStructureMain',
             relNodeLabel: 'Space',
           },
           ['TaskTypeProperty'],
         );
   
         const taskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'requested by',
             variableName: 'requestedBy',
             type: 'relOut',
             foreignUrl: 'USER_URL',
             multiLabel: false,
             urlType: 'GET',
             uniqueRel: true,
             relParentNodeLabel: 'UserMain',
             relNodeLabel: 'User',
           },
           ['TaskTypeProperty'],
         );
   
   
         const taskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
           {
             ...new TaskType(),
             language: 'ar',
             name: 'attached documents',
             variableName: 'attachedDocuments',
             type: 'relOut',
             foreignUrl: 'MINIO_URL',
             multiLabel: false,
             isFile: true,
             urlType: 'POST',
             uniqueRel: true,
           },
           ['TaskTypeProperty'],
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode1AR.identity.low,
           taskTypeNode1AR.identity.low,
         );
       
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode5AR.identity.low,
           taskTypeNode1AR.identity.low,
         );
   
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode11AR.identity.low,
           taskTypeNode1AR.identity.low,
         );
   
      
         await this.neo4jService.addRelations(
           taskTypeOtherRelationPropertyNode14AR.identity.low,
           taskTypeNode1AR.identity.low,
         );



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