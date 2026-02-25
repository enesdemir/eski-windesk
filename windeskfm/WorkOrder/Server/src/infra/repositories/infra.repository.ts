/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
const exceljs = require('exceljs');
import * as path from 'path';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { InfraInterface } from 'src/common/interface/infra.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService, private readonly kafkaService: NestKafkaService) {}
  async createConstraints() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT ON (node:User) ASSERT node.referenceId IS UNIQUE',
    ];

    constraintArr.forEach((element) => {
      neo4Transaction
        .run(element)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);

          neo4Transaction.rollback();
        });
    });
    neo4Transaction.commit();
    neo4Transaction.close();

    /* without transaction
    arr.forEach(async (element) => {
      await this.neo4jService
        .write(element)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    });
    */
    return 'constraints succesfully created';
  }
  async create() {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Infra'], { realm: 'Signum' });

      if (realmUniqness.length > 0) {
        throw new HttpException('realm must bu uniqe for Root node', 400);
      }

      //create  node with multi or single label
      const infraNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'Infra', realm: 'Signum' },
        ['Infra'],
      );
      const classificationNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'Classification', realm: 'Signum' },
        ['Classification'],
      );
      const workspacesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'WorkSpaces', realm: 'Signum' },
        ['WorkSpaces'],
      );
      const workflowsNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'WorkFlows', realm: 'Signum' },
        ['WorkFlows'],
      );

      const projectTypesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'ProjectTypes', realm: 'Signum' },
        ['ProjectTypes'],
      );
      const featuresNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'Features', realm: 'Signum' },
        ['Features'],
      );
      const regulationsNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isCanceled: false, name: 'Regulations', realm: 'Signum' },
        [Neo4jLabelEnum.REGULATIONS],
      );
      const cronJobsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'CronJobs',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['CronJobs'],
      );

      const decisionModelNotationsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'DecisionModelNotations',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['DecisionModelNotations'],
      );

      ////////////////// Virtual nodes's main nodes ///////////////////////////////////////////////
      const usersNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Users',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Users'],
      );

      const assetMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Assets Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['AssetMain'],
      );

      const componentMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Components Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ComponentMain'],
      );
      const spareMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Spares Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['SpareMain'],
      );
      const resourceMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Resources Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ResourceMain'],
      );
      const typeMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Types Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['TypeMain'],
      );
      const systemMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Systems Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['SystemMain'],
      );
      await this.neo4jService.addRelations(componentMain.identity.low, assetMain.identity.low);
      await this.neo4jService.addRelations(spareMain.identity.low, assetMain.identity.low);
      await this.neo4jService.addRelations(resourceMain.identity.low, assetMain.identity.low);
      await this.neo4jService.addRelations(typeMain.identity.low, assetMain.identity.low);
      await this.neo4jService.addRelations(systemMain.identity.low, assetMain.identity.low);

      const facilityStructureMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Facility Structures Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['FacilityStructureMain'],
      );

      const wareHouseMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Warehouses Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['WarehouseMain'],
      );

      const contactMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Contacts Main Node',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ContactMain'],
      );

      /////////////////////////////////////////////////////////////////////////////////////////////
      const slasNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'SlaMain',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['SlaMain'],
      );

      const slaCalendarMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'SLACalendarMain',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        [Neo4jLabelEnum.SLA_CALENDAR_MAIN],
      );

      const realmCalendarNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'RealmCalendar',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        [Neo4jLabelEnum.REALM_CALENDAR_MAIN],
      );

      await this.neo4jService.addRelations(classificationNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(regulationsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(workflowsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(workspacesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(projectTypesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(decisionModelNotationsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(featuresNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(cronJobsNode.identity.low, infraNode.identity.low);

      await this.neo4jService.addRelations(usersNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(facilityStructureMain.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(assetMain.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(wareHouseMain.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(contactMain.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(typeMain.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(systemMain.identity.low, infraNode.identity.low);

      await this.neo4jService.addRelations(slasNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(slaCalendarMainNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(realmCalendarNode.identity.low, infraNode.identity.low);

      const weekdaysMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WeekdayMain',
          code: 'WeekdayMain',
          realm: 'Signum',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.WEEKDAY_MAIN],
      );

      const weekdaysEnNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WeekdayMain_en',
          code: 'WeekdayMain',
          realm: 'Signum',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.WEEKDAY_EN],
      );
      const weekdaysTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WeekdayMain_tr',
          code: 'WeekdayMain',
          language: 'tr',
          realm: 'Signum',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.WEEKDAY_TR],
      );

      await this.neo4jService.addRelations(weekdaysMainNode.identity.low, realmCalendarNode.identity.low);
      await this.neo4jService.addRelations(weekdaysEnNode.identity.low, weekdaysMainNode.identity.low);
      await this.neo4jService.addRelations(weekdaysTrNode.identity.low, weekdaysMainNode.identity.low);

      //en
      const mondayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Monday',
          code: 'monday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const tuesdayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Tuesday',
          code: 'tuesday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const wednesdayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Wednesday',
          code: 'wednesday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const thursdayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Thursday',
          code: 'thursday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const fridayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Friday',
          code: 'friday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const saturdayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Saturday',
          code: 'saturday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );
      const sundayNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Sunday',
          code: 'sunday',
          language: 'en',
          canCopied: true,
          isActive: true,
          default: true,
        },
        [Neo4jLabelEnum.DAY],
      );

      await this.neo4jService.addRelations(mondayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(tuesdayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(wednesdayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(thursdayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(fridayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(saturdayNode.identity.low, weekdaysEnNode.identity.low);
      await this.neo4jService.addRelations(sundayNode.identity.low, weekdaysEnNode.identity.low);

      //Tr
      const mondayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Monday',
          code: 'monday',
          canCopied: true,
          language: 'tr',
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const tuesdayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Tuesday',
          language: 'tr',
          code: 'tuesday',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const wednesdayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Wednesday',
          code: 'wednesday',
          language: 'tr',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const thursdayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Thursday',
          code: 'thursday',
          language: 'tr',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const fridayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Friday',
          code: 'friday',
          language: 'tr',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const saturdayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Saturday',
          code: 'saturday',
          language: 'tr',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );
      const sundayTrNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Sunday',
          code: 'sunday',
          language: 'tr',
          canCopied: true,
          isActive: true,
          default: true,
        },
        ['Day'],
      );

      await this.neo4jService.addRelations(mondayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(tuesdayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(wednesdayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(thursdayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(fridayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(saturdayTrNode.identity.low, weekdaysTrNode.identity.low);
      await this.neo4jService.addRelations(sundayTrNode.identity.low, weekdaysTrNode.identity.low);

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Default WorkFlow',
          code: 'Base1',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: true,
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workflowsNode.identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const projectTypeNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WorkOrder',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ProjectType'],
      );

      await this.neo4jService.addRelations(projectTypeNode.identity.low, projectTypesNode.identity.low);

      const featureNode = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Task',
          isActive: true,
        },
        ['Feature'],
      );

      await this.neo4jService.addRelations(featureNode.identity.low, featuresNode.identity.low);

      const workSpaceTypesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WorkSpaceTypes',
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language: 'en',
        },
        ['WorkSpaceTypes_en'],
      );
      const workSpaceTypesNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WorkSpaceTypes',
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language: 'tr',
        },
        ['WorkSpaceTypes_tr'],
      );
      await this.neo4jService.addRelations(workSpaceTypesNode.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(workSpaceTypesNodeTR.identity.low, classificationNode.identity.low);

      const workSpaceTypeNode1 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Technical Service',
          code: 'WorkSpaceType1',
          isActive: true,
          language: 'en',
        },
        ['WorkSpaceType'],
      );
      const workSpaceTypeNode1TR = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Teknik Servis',
          code: 'WorkSpaceType1',
          isActive: true,
          language: 'tr',
        },
        ['WorkSpaceType'],
      );
      await this.neo4jService.addRelations(workSpaceTypeNode1.identity.low, workSpaceTypesNode.identity.low);
      await this.neo4jService.addRelations(workSpaceTypeNode1TR.identity.low, workSpaceTypesNodeTR.identity.low);

      const workSpaceTypeNode2 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Support Service',
          code: 'WorkSpaceType2',
          isActive: true,
          language: 'en',
        },
        ['WorkSpaceType'],
      );
      const workSpaceTypeNode2TR = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Destek Servisi',
          code: 'WorkSpaceType2',
          isActive: true,
          language: 'tr',
        },
        ['WorkSpaceType'],
      );
      await this.neo4jService.addRelations(workSpaceTypeNode2.identity.low, workSpaceTypesNode.identity.low);
      await this.neo4jService.addRelations(workSpaceTypeNode2TR.identity.low, workSpaceTypesNodeTR.identity.low);

      const projectTypesNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'ProjectTypes',
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language: 'en',
        },
        ['ProjectTypes_en'],
      );

      const projectTypesNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'ProjectTypes',
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language: 'tr',
        },
        ['ProjectTypes_tr'],
      );
      await this.neo4jService.addRelations(projectTypesNodeEN.identity.low, projectTypesNode.identity.low);
      await this.neo4jService.addRelations(projectTypesNodeTR.identity.low, projectTypesNode.identity.low);

      const projectTypeNode1 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'WorkOrder',
          code: 'ProjectType1',
          isActive: true,
          language: 'en',
        },
        ['ProjectType'],
      );
      const projectTypeNode1TR = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'İş Emri',
          code: 'ProjectType1',
          isActive: true,
          language: 'tr',
        },
        ['ProjectType'],
      );
      await this.neo4jService.addRelations(projectTypeNode1.identity.low, projectTypesNodeEN.identity.low);
      await this.neo4jService.addRelations(projectTypeNode1TR.identity.low, projectTypesNodeTR.identity.low);

      const projectTypeNode2 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'Blank',
          code: 'ProjectType0',
          isActive: true,
          language: 'en',
        },
        ['ProjectType'],
      );
      const projectTypeNode2TR = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isCanceled: false,
          name: 'İş Boş',
          code: 'ProjectType0',
          isActive: true,
          language: 'tr',
        },
        ['ProjectType'],
      );
      await this.neo4jService.addRelations(projectTypeNode2.identity.low, projectTypesNodeEN.identity.low);
      await this.neo4jService.addRelations(projectTypeNode2TR.identity.low, projectTypesNodeTR.identity.low);

      return infraNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async importClassificationFromExcel(file: Express.Multer.File, language: string) {
    let data = [];
    let columnNames: string[] = [];
    let columnsLength: number;

    let buffer = new Uint8Array(file.buffer);
    const workbook = new exceljs.Workbook();

    await workbook.xlsx.load(buffer).then(function async(book) {
      const instructionsSheet = book.getWorksheet(1);
      const realmAndValue = instructionsSheet
        .getRow(1)
        .values.splice(1)
        .map((x) => x.toLocaleLowerCase());

      // if (!realmAndValue.includes('realm') || realmAndValue.length != 2) {
      //   console.log('realm and its value are not');
      // } else {
      const sheet = book.getWorksheet(20);

      columnsLength = book.getWorksheet(20)._columns?.length; //column length of specific sheet

      for (let i = 1; i <= columnsLength; i++) {
        data.push(sheet.getColumn(i).values);
      }

      //console.log(data.length)
      // for(let a = 0; a < data.length; a++){
      //   columnNames.push(data[a][1]);
      // }

      //}
    });

    let [
      ApprovalBy,
      AreaUnit,
      AssetType,
      category_facility,
      category_space,
      category_element,
      category_product,
      category_role,
      ...others
    ] = data;

    //let firstThree = [ApprovalBy, AreaUnit, AssetType];
    let classifications = [category_facility, category_space, category_role];

    /////////// classifications ////////////////////////////////
    for (let i = 0; i < classifications.length; i++) {
      let deneme = [];

      for (let index = 2; index < classifications[i].length; index++) {
        const element = classifications[i][index].split(new RegExp(/\s{3,}|:\s/g));

        deneme.push(element);
      }
      for (let i = 0; i < deneme.length; i++) {
        deneme[i][0] = deneme[i][0].replace(/ /g, '-');
      }

      let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

      deneme.sort(collator.compare[0]);

      ////// add digits to codes /////
      for (let index = 0; index < deneme.length; index++) {
        deneme[index][0] = deneme[index][0].replaceAll('-', '');
      }
      let long = await Math.max(...deneme.map((val) => val[0].length));

      for (let index = 0; index < deneme.length; index++) {
        if (deneme[index][0].length == 4) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 4) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 6) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 6) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 8) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 8) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 10) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 10) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 12) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 12) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 14) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 14) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 16) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 16) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        }
      }
      let classificationName2 = `OmniClass${deneme[0][0].slice(0, 2)}`;

      let newClassification = [];
      let codearray = [];

      for (let q = 0; q < deneme.length; q++) {
        let parentcode = '';
        var z = 0;
        codearray = await deneme[q][0].split('-');

        for (let j = 0; j < codearray.length; j++) {
          if (codearray[j] == '00') {
            z = z + 1;
          }
        }

        if (z == 0) {
          for (let i = 0; i < codearray.length - 1; i++) {
            if (parentcode == '') {
              parentcode = codearray[i];
            } else {
              parentcode = parentcode + '-' + codearray[i];
            }
          }
          if (codearray.length == 4) {
            parentcode = parentcode + '-' + '00';
          }
        } else {
          if (z == 1) {
            for (let i = 0; i < codearray.length - 2; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00';
          } else if (z == 2) {
            for (let i = 0; i < codearray.length - 3; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00-00';
          } else if (z == 3) {
            for (let i = 0; i < codearray.length - 4; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00';
            }
          } else if (z == 4) {
            for (let i = 0; i < codearray.length - 5; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00';
            }
          } else if (z == 5) {
            for (let i = 0; i < codearray.length - 6; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = (await parentcode) + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00';
            } else {
              parentcode = (await parentcode) + '-' + '00-00-00-00-00-00';
            }
          } else if (z == 6) {
            for (let i = 0; i < codearray.length - 7; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = (await parentcode) + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00-00';
            } else {
              parentcode = (await parentcode) + '-' + '00-00-00-00-00-00-00';
            }
          }
        }

        var codestr = '';
        for (let t = 0; t < codearray.length; t++) {
          if (codestr == '') {
            codestr = codearray[t];
          } else {
            codestr = codestr + '-' + codearray[t];
          }
        }

        let dto = {
          code: codestr,
          parentCode: parentcode.length < codestr.length ? parentcode + '-00' : parentcode,
          name: deneme[q][1],
          key: generateUuid(),
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
        };

        newClassification.push(dto);
      }

      const realmName = 'Signum';
      ///////// the process start here

      let cypher = `Match (a:Infra {realm:"${realmName}"})-[:PARENT_OF]->(n:Classification {realm:"${realmName}"}) MERGE (b:${classificationName2}_${language} {code:"${newClassification[0].parentCode}",isActive: true,name:"${classificationName2}",isDeleted:${newClassification[i].isDeleted},canCopied:true,canDelete:false,realm:"${realmName}",isRoot:true,canDisplay:true,language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
      let data = await this.neo4jService.write(cypher);

      for (let i = 0; i < newClassification.length; i++) {
        let cypher2 = `MATCH (n:${classificationName2}_${language}) where n.code="${newClassification[i].parentCode}" MERGE (b:${classificationName2}_${language} {code:"${newClassification[i].code}",parentCode:"${newClassification[i].parentCode}",name:"${newClassification[i].name}",isDeleted:${newClassification[i].isDeleted},isActive:${newClassification[i].isActive},canDelete:${newClassification[i].canDelete},canDisplay:${newClassification[i].canDisplay},language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
        let data2 = await this.neo4jService.write(cypher2);
      }
    }
  }

  async importDefaultValuesOfFacilityClassification() {
    const filePath = path.resolve(__dirname.replace('dist', 'src'), 'infra-facility.xlsx');
    const workbook = new exceljs.Workbook();
    const content = await workbook.xlsx.readFile(filePath);

    let classificationNode = await this.neo4jService.findByLabelAndFilters(['Classification'], { realm: 'Signum' });

    let columnLength = content['_worksheets'][1]['_columns'].length;

    for (let i = 0; i < columnLength; i++) {
      let array = content['_worksheets'][1]['_columns'][i].values as Array<string>;

      let [name, language] = array[1].split('_');
      console.log(name, language);
      const mainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name,
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language,
        },
        [name + '_' + language],
      );

      for (let index = 2; index < array.length; index++) {
        let [childCode, childValue] = array[index].split(': ');
        console.log(childCode, childValue);
        let node = await this.neo4jService.createNode(
          {
            canDelete: true,
            canDisplay: true,
            isDeleted: false,
            isCanceled: false,
            name: childValue,
            code: childCode + (index - 1),
            isActive: true,
            language,
          },
          [name],
        );

        await this.neo4jService.addRelations(node.identity.low, mainNode.identity.low);
      }
      await this.neo4jService.addRelations(mainNode.identity.low, classificationNode[0].get('n').identity.low);
    }
  }
}
