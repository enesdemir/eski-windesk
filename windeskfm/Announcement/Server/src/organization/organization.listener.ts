import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, UseFilters } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { catchError, map } from 'rxjs';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { AnnouncementEntity } from './entities/user.entity';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';

UseFilters(new CustomRpcExceptionFilter());
@Controller('organizationListener')
@Unprotected()
export class OrganizationListenerController {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}
  @EventPattern('createFacility')
  async createFacilityListener(@Payload() message) {
    const facilityInfo = message;

    const realm = facilityInfo.realm;

    const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

    if (realmUniqness.length > 0) {
      return 'cannat add node';
    }

    // await this.httpService
    //   .get(`${process.env.STRUCTURE_URL}/${facilityInfo.key}`)
    //   .pipe(
    //     catchError(() => {
    //       throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
    //     }),
    //   )
    //   .pipe(map((response) => response.data));

    const announcementEntegrationsMain = new AnnouncementEntity();
    announcementEntegrationsMain.realm = realm;

    const announcement = new AnnouncementEntity();
    announcement.realm = realm;

    const classification = new AnnouncementEntity();
    classification.realm = realm;

    const cronJobs = new AnnouncementEntity();
    cronJobs.realm = realm;

    const announcementMain = new AnnouncementEntity();
    announcementMain.realm = realm;

    const organizationInfo = {
      name: realm,
    };
    const classificationInfo = {
      name: realm + 'Classification',
    };

    const announcementEntegrationsMainInfo = {
      name: realm + 'AnnouncementEntegrationsMains',
    };
    const cronJobsInfo = {
      name: realm + 'CronJobs',
    };

    const announcementMainInfo = {
      name: realm + 'AnnouncementMains',
    };

    const finalOrganizationObject = assignDtoPropToEntity(announcement, organizationInfo);
    const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
    const finalAnnouncementMainObject = assignDtoPropToEntity(announcementMain, announcementMainInfo);
    const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
    const finalAnnouncementEntegrationsMainsObject = assignDtoPropToEntity(
      announcementEntegrationsMain,
      announcementEntegrationsMainInfo,
    );

    //create  node with multi or single label
    const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
    const classificationsNode = await this.neo4jService.createNode(finalClassificationObject, [
      Neo4jLabelEnum.CLASSIFICATION_MAIN,
    ]);
    const announcementMainNode = await this.neo4jService.createNode(finalAnnouncementMainObject, [
      Neo4jLabelEnum.ANNOUNCEMENT_MAIN,
    ]);
    const announcementIntegrationsMainNode = await this.neo4jService.createNode(
      finalAnnouncementEntegrationsMainsObject,
      [Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON_MAIN],
    );
    const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, [Neo4jLabelEnum.CRONJOB_MAIN]);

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
      classificationsNode.identity.low,
      classificationsNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      announcementMainNode.identity.low,
      announcementMainNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      announcementIntegrationsMainNode.identity.low,
      announcementIntegrationsMainNode.labels,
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
          { isDeleted: false },
          createdNodes.identity.low,
          createdNodes.labels,
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
        console.log(replicableNode.get('children').labels);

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
          });
        }
      });
    });
  }

  @EventPattern('deleteAllNodesListener')
  async deleteAllNodesListener(@Payload() message) {
    //await this.neo4jService.write('MATCH (n) detach delete n');
  }
}
