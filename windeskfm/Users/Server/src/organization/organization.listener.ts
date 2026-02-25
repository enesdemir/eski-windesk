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
import { User } from './entities/user.entity';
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

    const user = new User();
    user.realm = realm;

    const users = new User();
    users.realm = realm;

    const groups = new User();
    groups.realm = realm;

    const cronJobs = new User();
    cronJobs.realm = realm;

    const decisionModelNotations = new User();
    decisionModelNotations.realm = realm;

    const roles = new User();
    roles.realm = realm;

    const organizationInfo = {
      name: realm,
    };
    const usersInfo = {
      name: realm + 'Users',
    };
    const groupsInfo = {
      name: realm + 'Groups',
    };
    const cronJobsInfo = {
      name: realm + 'CronJobs',
    };

    const decisionModelNotationsInfo = {
      name: realm + 'DecisionModelNotations',
    };

    const rolesInfo = {
      name: realm + 'Roles',
    };

    const finalOrganizationObject = assignDtoPropToEntity(user, organizationInfo);
    const finalUsersObject = assignDtoPropToEntity(users, usersInfo);
    const finalGroupsObject = assignDtoPropToEntity(groups, groupsInfo);
    const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
    const finalDecisionModelNotationsObject = assignDtoPropToEntity(decisionModelNotations, decisionModelNotationsInfo);
    const rolesObject = assignDtoPropToEntity(roles, rolesInfo);

    //create  node with multi or single label
    const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
    const usersNode = await this.neo4jService.createNode(finalUsersObject, [Neo4jLabelEnum.USERS]);
    const groupsNode = await this.neo4jService.createNode(finalGroupsObject, [Neo4jLabelEnum.GROUPS]);

    const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);
    const rolesNode = await this.neo4jService.createNode(rolesObject, ['Roles']);
    const mainRolesNode = await this.neo4jService.createNode(rolesObject, ['MainRolesNode']);
    const compositeRolesNode = await this.neo4jService.createNode(rolesObject, ['CompositeRolesNode']);

    const decisionModelNotationsNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
      'DecisionModelNotations',
    ]);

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
      usersNode.identity.low,
      usersNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      groupsNode.identity.low,
      groupsNode.labels,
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
      rolesNode.identity.low,
      rolesNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    //note for main roles node
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      mainRolesNode.identity.low,
      mainRolesNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    //note for composite roles node
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      compositeRolesNode.identity.low,
      compositeRolesNode.labels,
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
    await this.neo4jService.write('MATCH (n) detach delete n');
  }
}
