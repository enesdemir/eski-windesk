import { HttpService } from '@nestjs/axios';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Injectable } from '@nestjs/common';
import { Facility } from './entities/facility.entity';

@Injectable()
export class OrganizationService {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}

  async createFacility(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length > 0) {
        return 'realm must be uniq';
      }

      // await this.httpService
      //   .get(`${process.env.STRUCTURE_URL}/${facilityInfo.key}`)
      //   .pipe(
      //     catchError(() => {
      //       throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
      //     }),
      //   )
      //   .pipe(map((response) => response.data));

      const facility = new Facility();
      facility.realm = realm;
      const asset = new Facility();
      asset.realm = realm;
      const structure = new Facility();
      structure.realm = realm;
      const classification = new Facility();
      classification.realm = realm;
      const contact = new Facility();
      contact.realm = realm;
      const config = new Facility();
      config.realm = realm;

      const sats = new Facility();
      sats.realm = realm;
      // const sap = new Facility();
      // sap.realm = realm;

      const headers = new Facility();
      headers.realm = realm;

      const paymentRequests = new Facility();
      paymentRequests.realm = realm;

      const cronJobs = new Facility();
      cronJobs.realm = realm;

      const decisionModelNotations = new Facility();
      decisionModelNotations.realm = realm;

      // const headersInfo = {
      //   name: realm + 'Headers'
      // };

      // const paymentRequestsInfo = {
      //   name: realm + 'PaymentRequests'
      // };

      const satsInfo = {
        name: realm + 'Sat',
      };

      const organizationInfo = {
        name: realm,
      };

      const classificationInfo = {
        name: realm + 'Classification',
      };

      const assetInfo = {
        name: realm + 'Asset',
      };

      const configInfo = {
        name: realm + 'Config',
      };

      const cronJobsInfo = {
        name: realm + 'CronJobs',
      };

      const decisionModelNotationsInfo = {
        name: realm + 'DecisionModelNotations',
      };

      const finalOrganizationObject = assignDtoPropToEntity(facility, organizationInfo);
      const finalAssetObject = assignDtoPropToEntity(asset, assetInfo);
      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalConfigObject = assignDtoPropToEntity(config, configInfo);
      const finalSatObject = assignDtoPropToEntity(sats, satsInfo);
      const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
      const finalDecisionModelNotationsObject = assignDtoPropToEntity(
        decisionModelNotations,
        decisionModelNotationsInfo,
      );

      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const assetNode = await this.neo4jService.createNode(finalAssetObject, [Neo4jLabelEnum.ASSET]);
      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const configNode = await this.neo4jService.createNode(finalConfigObject, [Neo4jLabelEnum.SYSTEM_CONFIG]);
      const satNode = await this.neo4jService.createNode(finalSatObject, ['Sat']);
      const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);

      const decisionModelNotationsNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
        'DecisionModelNotations',
      ]);

      //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       satNode.identity.low,
      //       satNode.labels,
      //       { isDeleted: false },
      //       paymentRequestsNode.identity.low,
      //       paymentRequestsNode.labels,
      //       { isDeleted: false },
      //       RelationName.PARENT_OF,
      //       { isDeleted: false },
      //       RelationDirection.RIGHT,
      //     );

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       satNode.identity.low,
      //       satNode.labels,
      //       { isDeleted: false },
      //       headersNode.identity.low,
      //       headersNode.labels,
      //       { isDeleted: false },
      //       RelationName.PARENT_OF,
      //       { isDeleted: false },
      //       RelationDirection.RIGHT,
      //     );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        cronJobsNode.identity.low,
        cronJobsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        decisionModelNotationsNode.identity.low,
        decisionModelNotationsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   assetNode.identity.low,
      //   {},
      //   organizationNode.identity.low,
      //   {},
      // );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   configNode.identity.low,
      //   {},
      //   organizationNode.identity.low,
      //   {},
      // );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        configNode.identity.low,
        configNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const types = new Facility();
      types.realm = realm;
      const typesInfo = {
        name: 'Types',
      };
      const finalTypesObject = assignDtoPropToEntity(types, typesInfo);
      const typesNode = await this.neo4jService.createNode(finalTypesObject, [Neo4jLabelEnum.TYPES]);

      // await this.neo4jService.addParentRelationByIdAndFilters(typesNode.identity.low, {}, assetNode.identity.low, {});
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        typesNode.identity.low,
        typesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['Infra'],
        { realm: 'Signum' },
        [],
        {},
      );

      infraFirstLevelChildren.map(async (node) => {
        //from lvl 1 to lvl 2 which nodes are replicable
        // const replicableNodes = await this.neo4jService.findChildrensByIdOneLevel(
        //   node.get('children').identity.low,
        //   {},
        //   [],
        //   { canCopied: true, isRoot: true },
        //   'PARENT_OF',
        // );

        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        //target realm node(Classification,Types)
        const targetRealmNode = await this.neo4jService.findByLabelAndFilters(node.get('children').labels, { realm });

        replicableNodes.map(async (replicableNode) => {
          replicableNode.get('children').properties.realm = realm;
          const key = generateUuid();
          replicableNode.get('children').properties.key = key;
          const createdNodes = await this.neo4jService.createNode(
            replicableNode.get('children').properties,
            replicableNode.get('children').labels,
          );
          // await this.neo4jService.addParentRelationByIdAndFilters(
          //   createdNodes.identity.low,
          //   {},
          //   targetRealmNode[0].get('n').identity.low,
          //   {},
          // );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            targetRealmNode[0].get('n').identity.low,
            targetRealmNode[0].get('n').labels,
            { isDeleted: false },
            createdNodes.identity.low,
            createdNodes.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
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

          // const replicableNodesChilds = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
          //   createdNodes.labels,
          //   { realm },
          //   [],
          //   {},
          //   'PARENT_OF',
          // );
          const replicableNodesChilds = await this.neo4jService.findChildrensByLabelsAndFilters(
            createdNodes.labels,
            { realm, isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();

              // await this.neo4jService.updateByIdAndFilter(node.get('children').identity.low, {}, [], { key });
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                { isDeleted: false },
                [],
                { key },
              );
              const systemsNode = await this.neo4jService.findByLabelAndFilters(
                [Neo4jLabelEnum.SYSTEMS],
                { realm },
                [],
              );
              await this.neo4jService.updateByIdAndFilter(
                systemsNode[0].get('n').identity.low,
                systemsNode[0].get('n').labels,
                { isDeleted: false },
                [],
                { id: systemsNode[0].get('n').identity.low },
              );
            });
          }
        });
      });

      // await this.geciciNeo4jService.updateRelationByLabelsWithRelationNameAndFilters(
      //   ["Root"],
      //   {isDeleted: false, realm : realm},
      //   [""],
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {},
      //   {isDeleted: false},
      //   '',
      //   RelationDirection.RIGHT,

      // )
      return { message: 'success' };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
