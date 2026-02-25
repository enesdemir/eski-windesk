import { HttpService } from '@nestjs/axios';
import { Controller, HttpException } from '@nestjs/common';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { catchError, map } from 'rxjs';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Facility, FacilityOgm } from './entities/facility.entity';
import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('organizationListener')
@UseFilters(new CustomRpcExceptionFilter())
@Unprotected()
export class OrganizationListenerController {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}

  @EventPattern('createFacility')
  async createFacilityListener(@Payload() message) {
    try {
      const facilityInfo = message;

      const realm = facilityInfo.realm;

      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length > 0) {
        return 'realm must be uniq';
      }

      await this.httpService
        .get(`${process.env.STRUCTURE_URL}/${facilityInfo.key}`)
        .pipe(
          catchError(() => {
            throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
          }),
        )
        .pipe(map((response) => response.data));

      const facility = new FacilityOgm();
      facility.realm = realm;
      const regulations = new FacilityOgm();
      regulations.realm = realm;
      const classification = new FacilityOgm();
      classification.realm = realm;
      const workspaces = new FacilityOgm();
      workspaces.realm = realm;
      const features = new FacilityOgm();
      features.realm = realm;
      const projectTypes = new FacilityOgm();
      projectTypes.realm = realm;
      const workFlows = new FacilityOgm();
      workFlows.realm = realm;
      const cronJobs = new FacilityOgm();
      cronJobs.realm = realm;

      const checkLists = new FacilityOgm();
      checkLists.realm = realm;
      const checkItems = new FacilityOgm();
      checkItems.realm = realm;

      const realmCalendar = new FacilityOgm();
      realmCalendar.realm = realm;

      const slaCalendar = new FacilityOgm();
      slaCalendar.realm = realm;

      const slaMain = new FacilityOgm();
      slaMain.realm = realm;

      const decisionModelNotations = new FacilityOgm();
      decisionModelNotations.realm = realm;

      const users = new FacilityOgm();
      users.realm = realm;

      const contactMain = new FacilityOgm();
      contactMain.realm = realm;

      const warehouseMain = new FacilityOgm();
      warehouseMain.realm = realm;

      const assetMain = new FacilityOgm();
      assetMain.realm = realm;

      const facilityStructureMain = new FacilityOgm();
      facilityStructureMain.realm = realm;

      const organizationInfo = {
        name: realm,
      };
      const regulationsInfo = {
        name: realm + ' Regulations',
      };
      const classificationInfo = {
        name: realm + 'Classification',
      };

      const projectTypesInfo = {
        name: realm + 'ProjectTypes',
      };

      const workspacesInfo = {
        name: realm + 'Workspaces',
      };
      const featuresInfo = {
        name: realm + 'Features',
      };
      const workFlowsInfo = {
        name: realm + 'WorkFlows',
      };
      const cronJobsInfo = {
        name: realm + 'CronJobs',
      };
      const checkListsInfo = {
        name: realm + 'CheckLists',
      };
      const checkItemsInfo = {
        name: realm + 'ChecKItems',
      };
      const decisionModelNotationsInfo = {
        name: realm + 'DecisionModelNotations',
      };

      const usersInfo = {
        name: realm + 'Users',
      };

      const realmCalendarInfo = {
        name: realm + 'Calendar',
      };

      const slaCalendarInfo = {
        name: realm + 'slaCalendar',
      };

      const slaMainInfo = {
        name: realm + 'slaMain',
      };

      const contactMainInfo = {
        name: realm + 'contactMain',
      };

      const warehouseMainInfo = {
        name: realm + 'wareHouseMain',
      };

      const assetMainInfo = {
        name: realm + 'assetMain',
      };

      const facilityStructureMainInfo = {
        name: realm + 'facilityStructureMain',
      };

      const finalOrganizationObject = assignDtoPropToEntity(facility, organizationInfo);
      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalProjectTypesObject = assignDtoPropToEntity(projectTypes, projectTypesInfo);
      const finalRegulationsObject = assignDtoPropToEntity(regulations, regulationsInfo);
      const finalWorkspacesObject = assignDtoPropToEntity(workspaces, workspacesInfo);
      const finalFeaturesObject = assignDtoPropToEntity(features, featuresInfo);
      const finalWorkFlowsObject = assignDtoPropToEntity(workFlows, workFlowsInfo);
      const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
      const finalCheckListsObject = assignDtoPropToEntity(checkLists, checkListsInfo);
      const finalCheckItemsObject = assignDtoPropToEntity(checkItems, checkItemsInfo);
      const finalRealmCalendarObject = assignDtoPropToEntity(realmCalendar, realmCalendarInfo);
      const finalslaCalendarObject = assignDtoPropToEntity(slaCalendar, slaCalendarInfo);
      const finalDecisionModelNotationsObject = assignDtoPropToEntity(
        decisionModelNotations,
        decisionModelNotationsInfo,
      );
      const finalUsersObject = assignDtoPropToEntity(users, usersInfo);
      const finalSlaMainObject = assignDtoPropToEntity(slaMain, slaMainInfo);
      const finalContactMainObject = assignDtoPropToEntity(contactMain, contactMainInfo);
      const finalWarehouseMainObject = assignDtoPropToEntity(warehouseMain, warehouseMainInfo);
      const finalAssetMainObject = assignDtoPropToEntity(assetMain, assetMainInfo);
      const finalFacilityStructureMainObject = assignDtoPropToEntity(facilityStructureMain, facilityStructureMainInfo);
      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const projectTypesNode = await this.neo4jService.createNode(finalProjectTypesObject, [
        Neo4jLabelEnum.PROJECT_TYPES,
      ]);
      const workspacesNode = await this.neo4jService.createNode(finalWorkspacesObject, [Neo4jLabelEnum.WORK_SPACES]);
      const featuresNode = await this.neo4jService.createNode(finalFeaturesObject, [Neo4jLabelEnum.FEATURES]);
      const workFlowsNode = await this.neo4jService.createNode(finalWorkFlowsObject, [Neo4jLabelEnum.WORKFLOWS]);
      const checkListsNode = await this.neo4jService.createNode(finalCheckListsObject, [Neo4jLabelEnum.CHECKLISTS]);
      const checkItemsNode = await this.neo4jService.createNode(finalCheckItemsObject, [Neo4jLabelEnum.CHECKITEMS]);
      const regulationsNode = await this.neo4jService.createNode(finalRegulationsObject, [Neo4jLabelEnum.REGULATIONS]);
      const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);
      const realmCalendarNode = await this.neo4jService.createNode(finalRealmCalendarObject, ['RealmCalendarMain']);
      const slaCalendarNode = await this.neo4jService.createNode(finalslaCalendarObject, ['SlaCalendarMain']);
      const decisionModelNotationsNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
        'DecisionModelNotations',
      ]);

      const usersNode = await this.neo4jService.createNode(finalUsersObject, ['Users']);

      const slaMainNode = await this.neo4jService.createNode(finalSlaMainObject, [Neo4jLabelEnum.SLA_MAIN]);

      const contactMainNode = await this.neo4jService.createNode(finalContactMainObject, [Neo4jLabelEnum.CONTACT_MAIN]);

      const warehouseMainNode = await this.neo4jService.createNode(finalWarehouseMainObject, [
        Neo4jLabelEnum.WAREHOUSE_MAIN,
      ]);

      const assetMainNode = await this.neo4jService.createNode(finalAssetMainObject, [Neo4jLabelEnum.ASSET_MAIN]);

      const facilityStructureMainNode = await this.neo4jService.createNode(finalFacilityStructureMainObject, [
        Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN,
      ]);

      //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        slaMainNode.identity.low,
        slaMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        regulationsNode.identity.low,
        regulationsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        workFlowsNode.identity.low,
        workFlowsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        projectTypesNode.identity.low,
        projectTypesNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        workspacesNode.identity.low,
        workspacesNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        featuresNode.identity.low,
        featuresNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        cronJobsNode.identity.low,
        cronJobsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        checkListsNode.identity.low,
        checkListsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        checkItemsNode.identity.low,
        checkItemsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        decisionModelNotationsNode.identity.low,
        decisionModelNotationsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        usersNode.identity.low,
        usersNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        realmCalendarNode.identity.low,
        realmCalendarNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        slaCalendarNode.identity.low,
        slaCalendarNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        contactMainNode.identity.low,
        contactMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        warehouseMainNode.identity.low,
        warehouseMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        assetMainNode.identity.low,
        assetMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        facilityStructureMainNode.identity.low,
        facilityStructureMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['Infra'],
        { realm: 'Signum' },
        [],
        {},
      );

      infraFirstLevelChildren.map(async (node) => {
        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false, isCanceled: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        replicableNodes.forEach((element) => {
          console.log(element);
        });

        //target realm node(Classification,Types)
        const targetRealmNode = await this.neo4jService.findByLabelAndFilters(node.get('children').labels, { realm });

        replicableNodes.map(async (replicableNode) => {
          console.log(replicableNode.get('children'));
          replicableNode.get('children').properties.realm = realm;
          const key = generateUuid();
          replicableNode.get('children').properties.key = key;
          const createdNodes = await this.neo4jService.createNode(
            replicableNode.get('children').properties,
            replicableNode.get('children').labels,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            targetRealmNode[0].get('n').identity.low,
            targetRealmNode[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdNodes.identity.low,
            createdNodes.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );

          const root = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm: 'Signum',
          });

          const targetRoot = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm,
          });

          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            root[0].get('n').identity.low,
            targetRoot[0].get('n').identity.low,
            'PARENT_OF',
          );

          const replicableNodesChilds = await this.neo4jService.findChildrensByLabelsAndFilters(
            createdNodes.labels,
            { realm, isDeleted: false, isCanceled: false },
            [],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
          );

          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();

              // await this.neo4jService.updateByIdAndFilter(node.get('children').identity.low, {}, [], { key });
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                { isDeleted: false, isCanceled: false },
                [],
                { key },
              );
            });
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  @EventPattern('deleteAllNodesListener')
  async deleteAllNodesListener(@Payload() message) {
    await this.neo4jService.write('MATCH (n) detach delete n');
  }
}
