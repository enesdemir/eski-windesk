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
import { DefaultProperties, User } from './entities/user.entity';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';

UseFilters(new CustomRpcExceptionFilter());
@Controller('organizationListener')
@Unprotected()
export class OrganizationListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
  ) {}
  @EventPattern('createFacility')
  async createFacilityListener(@Payload() message) {
    const facilityInfo = message;

    const realm = facilityInfo.realm;

    const realmUniqness = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.ROOT], { realm });

    if (realmUniqness.length > 0) {
      return 'cannot add node';
    }

    const organization = new User();
    organization.realm = realm;

    const emailTemplates = new User();
    emailTemplates.realm = realm;

    const mobileNotificationTemplates = new User();
    mobileNotificationTemplates.realm = realm;

    // default mobile notification template
    const defaultMobileNotificationTemplate = new User();

    const notificationUserTypes = new User();
    notificationUserTypes.realm = realm;

    const notificationActions = new User();
    notificationActions.realm = realm;

    const defaultMobileNotificationTemplateInfo = {
      name: 'Default Mobile Notification Template',
      title: '{{task_id}} created',
      description: 'A new task has been created with the id {{task_id}}',
    };

    const organizationInfo = {
      name: realm,
    };

    const emailTemplatesInfo = {
      name: realm + 'Email Templates',
    };

    const mobileNotificationTemplatesInfo = {
      name: realm + 'Mobile Notification Templates',
    };

    const notificationUserTypesInfo = {
      name: realm + 'Notification User Types',
    };

    const notificationActionsInfo = {
      name: realm + 'Notification Actions',
    };

    const finalOrganizationObject = assignDtoPropToEntity(organization, organizationInfo);
    const finalEmailTemplatesObject = assignDtoPropToEntity(emailTemplates, emailTemplatesInfo);
    const finalMobileNotificationTemplatesObject = assignDtoPropToEntity(
      mobileNotificationTemplates,
      mobileNotificationTemplatesInfo,
    );
    const finalDefaultMobileNotificationTemplateObject = assignDtoPropToEntity(
      defaultMobileNotificationTemplate,
      defaultMobileNotificationTemplateInfo,
    );

    const finalNotificationUserTypesObject = assignDtoPropToEntity(notificationUserTypes, notificationUserTypesInfo);

    const finalNotificationActionsObject = assignDtoPropToEntity(notificationActions, notificationActionsInfo);

    //create  node with multi or single label
    const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
    const emailTemplatesNode = await this.neo4jService.createNode(finalEmailTemplatesObject, [
      Neo4jLabelEnum.EMAIL_TEMPLATES,
    ]);
    const mobileNotificationTemplatesNode = await this.neo4jService.createNode(finalMobileNotificationTemplatesObject, [
      Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATES,
    ]);
    const defaultMobileNotificationTemplateNode = await this.neo4jService.createNode(
      finalDefaultMobileNotificationTemplateObject,
      [Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE],
    );

    const notificationUserTypesNode = await this.neo4jService.createNode(finalNotificationUserTypesObject, [
      Neo4jLabelEnum.NOTIFICATION_USER_TYPES,
    ]);

    const notificationActionsNode = await this.neo4jService.createNode(finalNotificationActionsObject, [
      Neo4jLabelEnum.NOTIFICATION_ACTIONS,
    ]);

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      emailTemplatesNode.identity.low,
      emailTemplatesNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      mobileNotificationTemplatesNode.identity.low,
      mobileNotificationTemplatesNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      mobileNotificationTemplatesNode.identity.low,
      mobileNotificationTemplatesNode.labels,
      { isDeleted: false },
      defaultMobileNotificationTemplateNode.identity.low,
      defaultMobileNotificationTemplateNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      notificationUserTypesNode.identity.low,
      notificationUserTypesNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      organizationNode.identity.low,
      organizationNode.labels,
      { isDeleted: false },
      notificationActionsNode.identity.low,
      notificationActionsNode.labels,
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    const notificationActionsProps = [
      { code: '0', name_en: 'Mobile', name_tr: 'Mobil' },
      { code: '1', name_en: 'Email', name_tr: 'E-posta' },
      { code: '2', name_en: 'Sms', name_tr: 'Sms' },
      { code: '3', name_en: 'Web', name_tr: 'Web' },
    ];

    for (const action of notificationActionsProps) {
      let en = await this.neo4jService.createNode(
        {
          ...new DefaultProperties(),
          code: action.code,
          name: action.name_en,
          language: 'en',
        },
        ['NotificationAction'],
      );

      await this.neo4jService.addRelations(en.identity.low, notificationActionsNode.identity.low);

      let tr = await this.neo4jService.createNode(
        {
          ...new DefaultProperties(),
          code: action.code,
          name: action.name_tr,
          language: 'tr',
        },
        ['NotificationAction'],
      );

      await this.neo4jService.addRelations(tr.identity.low, notificationActionsNode.identity.low);
    }

    const notificationUserTypeProps = [
      { code: '0', name_en: 'Requested By', name_tr: 'Talep Sahibi' },
      { code: '1', name_en: 'Assigned User', name_tr: 'Atanan Kullanıcı' },
      { code: '2', name_en: 'Assigned Group', name_tr: 'Atanan Grup' },
    ];

    for (const userType of notificationUserTypeProps) {
      let en = await this.neo4jService.createNode(
        {
          ...new DefaultProperties(),
          code: userType.code,
          name: userType.name_en,
          language: 'en',
        },
        ['NotificationUserType'],
      );

      await this.neo4jService.addRelations(en.identity.low, notificationUserTypesNode.identity.low);

      let tr = await this.neo4jService.createNode(
        {
          ...new DefaultProperties(),
          code: userType.code,
          name: userType.name_tr,
          language: 'tr',
        },
        ['NotificationUserType'],
      );

      await this.neo4jService.addRelations(tr.identity.low, notificationUserTypesNode.identity.low);
    }

    const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
      [Neo4jLabelEnum.INFRA],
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
          RelationName.PARENT_OF,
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
