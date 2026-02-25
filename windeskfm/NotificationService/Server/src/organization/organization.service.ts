import { Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { DefaultProperties, User } from './entities/user.entity';

@Injectable()
export class OrganizationService {
  constructor(private readonly neo4jService: Neo4jService) {}

  async createNotification(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.ROOT], { realm });

      if (realmUniqness.length > 0) {
        return 'cannot add node';
      }

      const organization = new User();
      organization.realm = realm;

      const virtualUserMain = new User();
      virtualUserMain.realm = realm;

      const deviceMain = new User();
      deviceMain.realm = realm;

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
        title: '{{task.taskCode}} created',
        description: 'A new task has been created with the id {{task.taskCode}}',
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

      const virtualUserMainInfo = {
        name: realm + 'Virtual User Main',
      };

      const deviceMainInfo = {
        name: realm + 'Device Main',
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
      const finalVirtualUserMainObject = assignDtoPropToEntity(virtualUserMain, virtualUserMainInfo);

      const finalDeviceMainObject = assignDtoPropToEntity(deviceMain, deviceMainInfo);

      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const emailTemplatesNode = await this.neo4jService.createNode(finalEmailTemplatesObject, [
        Neo4jLabelEnum.EMAIL_TEMPLATES,
      ]);
      const mobileNotificationTemplatesNode = await this.neo4jService.createNode(
        finalMobileNotificationTemplatesObject,
        [Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATES],
      );
      const defaultMobileNotificationTemplateNode = await this.neo4jService.createNode(
        finalDefaultMobileNotificationTemplateObject,
        [Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE],
      );
      const virtualUserMainNode = await this.neo4jService.createNode(finalVirtualUserMainObject, [
        Neo4jLabelEnum.VIRTUAL_USER_MAIN,
      ]);

      const deviceMainNode = await this.neo4jService.createNode(finalDeviceMainObject, [Neo4jLabelEnum.DEVICE_MAIN]);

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
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        virtualUserMainNode.identity.low,
        virtualUserMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        deviceMainNode.identity.low,
        deviceMainNode.labels,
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
        { code: '3', name_en: 'Assigned Approver Group', name_tr: 'Atanan Onay Grubu' },
        { code: '4', name_en: 'Created By', name_tr: 'Oluşturan' },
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

      const emailTemplatesProps = [
        {
          name: 'CREATE-TASK-ASSIGNED-USER',
          templateJson: JSON.stringify({
            root: {
              type: 'EmailLayout',
              data: {
                backdropColor: '#F5F5F5',
                canvasColor: '#FFFFFF',
                textColor: '#262626',
                fontFamily: 'MODERN_SANS',
                childrenIds: [
                  'block-1737543731049',
                  'block-1737543814119',
                  'block-1737543788734',
                  'block-1737616502864',
                  'block-1737616523880',
                  'block-1737616544004',
                  'block-1737616545342',
                  'block-1737616583772',
                  'block-1737543760393',
                ],
              },
            },
            'block-1737543731049': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Sayın {{assignedUser}},\n\n\n\n\n',
                },
              },
            },
            'block-1737543760393': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'bold',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'NOT: Bu eposta sistem tarafından otomatik olarak gönderilmekte. Lütfen yanıtlamayınız.\n',
                },
              },
            },
            'block-1737543788734': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  markdown: false,
                  text: 'Talep No: {{taskCode}}',
                },
              },
            },
            'block-1737543814119': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Aşağıda detayı bulunan {{taskCode}} no lu kayıt açılıp tarafınıza atanmıştır.',
                },
              },
            },
            'block-1737616502864': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Sahibi: {{requestedBy}}',
                },
              },
            },
            'block-1737616523880': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Mahal No: {{location}}',
                },
              },
            },
            'block-1737616544004': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: '​Talep Açıklaması: {{description}}',
                },
              },
            },
            'block-1737616545342': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Sla Kategori Kodu: {{slaCategory}}',
                },
              },
            },
            'block-1737616583772': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Açılma Tarihi: {{appointmentDate}}',
                },
              },
            },
          }),
          templateKeys: [
            'assignedUser',
            'taskCode',
            'requestedBy',
            'location',
            'description',
            'slaCategory',
            'appointmentDate',
          ],
        },
        {
          name: 'CREATE-TASK-ASSIGNED-GROUP',
          templateJson: JSON.stringify({
            root: {
              type: 'EmailLayout',
              data: {
                backdropColor: '#F5F5F5',
                canvasColor: '#FFFFFF',
                textColor: '#262626',
                fontFamily: 'MODERN_SANS',
                childrenIds: [
                  'block-1737546247194',
                  'block-1737546265996',
                  'block-1737546271158',
                  'block-1737546289082',
                  'block-1737546362710',
                  'block-1737546364921',
                  'block-1737546388763',
                  'block-1737546408986',
                  'block-1737546454338',
                ],
              },
            },
            'block-1737546247194': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'İyi günler,\n',
                },
              },
            },
            'block-1737546265996': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'İçerisinde bulunduğunuz {{assignedGroup}} atama grubuna talep atanmıştır. İlgili bilgi aşağıdadır.',
                },
              },
            },
            'block-1737546271158': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep No: {{taskCode}}',
                },
              },
            },
            'block-1737546289082': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Sahibi: {{reguestedBy}}\n\n',
                },
              },
            },
            'block-1737546362710': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Mahal No: {{location}}',
                },
              },
            },
            'block-1737546364921': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: '​Talep Açıklaması: {{description}}',
                },
              },
            },
            'block-1737546388763': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Sla Kategori Kodu: {{slaCategory}}',
                },
              },
            },
            'block-1737546408986': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Açılma Tarihi: {{appointmentDate}}\n\n',
                },
              },
            },
            'block-1737546454338': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'bold',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'NOT: Bu eposta sistem tarafından otomatik olarak gönderilmekte. Lütfen yanıtlamayınız.',
                },
              },
            },
          }),
          templateKeys: [
            'assignedGroup',
            'taskCode',
            'reguestedBy',
            'location',
            'description',
            'slaCategory',
            'appointmentDate',
          ],
        },
        {
          name: 'CREATE-TASK-REQUESTED-BY',
          templateJson: JSON.stringify({
            root: {
              type: 'EmailLayout',
              data: {
                backdropColor: '#F5F5F5',
                canvasColor: '#FFFFFF',
                textColor: '#262626',
                fontFamily: 'MODERN_SANS',
                childrenIds: [
                  'block-1737616648883',
                  'block-1737616650336',
                  'block-1737616651586',
                  'block-1737616719130',
                ],
              },
            },
            'block-1737616648883': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Sayın {{requestedBy}},',
                },
              },
            },
            'block-1737616650336': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Aşağıda detayı bulunan {{taskCode}} no lu kayıt açılıp hizmet sağlayıcıya iletilmiştir.\nSonuçlandığında sistemimizde kayıtlı olan eposta adresinize bilgi gönderilecektir.',
                },
              },
            },
            'block-1737616651586': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Detayı : {{description}}',
                },
              },
            },
            'block-1737616719130': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'bold',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'NOT: Bu eposta sistem tarafından otomatik olarak gönderilmekte. Lütfen yanıtlamayınız.',
                },
              },
            },
          }),
          templateKeys: ['requestedBy', 'taskCode', 'description'],
        },
        {
          name: 'CLOSED-TASK-REQUESTED-BY',
          templateJson: JSON.stringify({
            root: {
              type: 'EmailLayout',
              data: {
                backdropColor: '#F5F5F5',
                canvasColor: '#FFFFFF',
                textColor: '#262626',
                fontFamily: 'MODERN_SANS',
                childrenIds: [
                  'block-1737616230810',
                  'block-1737616254974',
                  'block-1737616258972',
                  'block-1737616260529',
                  'block-1737616261879',
                  'block-1737616364085',
                ],
              },
            },
            'block-1737616230810': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Sayın {{requestedBy}}',
                },
              },
            },
            'block-1737616254974': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Aşağıda detayı bulunan {{taskCode}} no lu ilgili bildiriminiz düzeltildi & Talebiniz yerine getirildi.',
                },
              },
            },
            'block-1737616258972': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Talep Detayı : {{description}}',
                },
              },
            },
            'block-1737616260529': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Kök Neden: {{rootCause}}',
                },
              },
            },
            'block-1737616261879': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'normal',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'Kök Neden Açıklaması: {{rootCauseDescription}}',
                },
              },
            },
            'block-1737616364085': {
              type: 'Text',
              data: {
                style: {
                  fontWeight: 'bold',
                  padding: {
                    top: 16,
                    bottom: 16,
                    right: 24,
                    left: 24,
                  },
                },
                props: {
                  text: 'NOT: Bu eposta sistem tarafından otomatik olarak gönderilmekte. Lütfen yanıtlamayınız.',
                },
              },
            },
          }),
          templateKeys: ['requestedBy', 'taskCode', 'description', 'rootCause', 'rootCauseDescription'],
        },
      ];

      for (const template of emailTemplatesProps) {
        let templateNode = await this.neo4jService.createNode(
          {
            ...new DefaultProperties(),
            templateJson: template.templateJson,
            name: template.name,
          },
          ['EmailTemplate'],
        );

        await this.neo4jService.addRelations(templateNode.identity.low, emailTemplatesNode.identity.low);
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
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async createAssignApproverGroup(realm: string) {
    try {
      Neo4jLabelEnum.NOTIFICATION_USER_TYPES;

      const mainUserTYpeNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.NOTIFICATION_USER_TYPES],
        { isDeleted: false, realm },
        [],
      );
      if (mainUserTYpeNode?.length > 0) {
      }

      const notificationUserTypeProps = [
        { code: '3', name_en: 'Assigned Approver Group', name_tr: 'Atanan Onay Grubu' },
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

        await this.neo4jService.addRelations(en.identity.low, mainUserTYpeNode[0].get('n').identity.low);

        let tr = await this.neo4jService.createNode(
          {
            ...new DefaultProperties(),
            code: userType.code,
            name: userType.name_tr,
            language: 'tr',
          },
          ['NotificationUserType'],
        );

        await this.neo4jService.addRelations(tr.identity.low, mainUserTYpeNode[0].get('n').identity.low);
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async createCreatedByUserType(realm: string) {
    try {
      // Find the main NotificationUserTypes node for this realm
      const mainUserTypeNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.NOTIFICATION_USER_TYPES],
        { isDeleted: false, realm },
        [],
      );

      if (!mainUserTypeNode || mainUserTypeNode.length === 0) {
        throw new Error(`NotificationUserTypes node not found for realm: ${realm}`);
      }

      // Check if code 4 already exists by finding children with code 4
      const existingUserTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['NotificationUserType'],
        { isDeleted: false, realm },
        [],
        { isDeleted: false, code: '4' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (existingUserTypes && existingUserTypes.length > 0) {
        return {
          message: `NotificationUserType with code 4 already exists for realm: ${realm}`,
          skipped: true,
        };
      }

      const notificationUserTypeProps = [
        { code: '4', name_en: 'Created By', name_tr: 'Oluşturan' },
      ];

      const createdNodes = [];

      for (const userType of notificationUserTypeProps) {
        // Create English version
        const en = await this.neo4jService.createNode(
          {
            ...new DefaultProperties(),
            code: userType.code,
            name: userType.name_en,
            language: 'en',
          },
          ['NotificationUserType'],
        );

        await this.neo4jService.addRelations(en.identity.low, mainUserTypeNode[0].get('n').identity.low);
        createdNodes.push({ language: 'en', id: en.identity.low });

        // Create Turkish version
        const tr = await this.neo4jService.createNode(
          {
            ...new DefaultProperties(),
            code: userType.code,
            name: userType.name_tr,
            language: 'tr',
          },
          ['NotificationUserType'],
        );

        await this.neo4jService.addRelations(tr.identity.low, mainUserTypeNode[0].get('n').identity.low);
        createdNodes.push({ language: 'tr', id: tr.identity.low });
      }

      return {
        message: `NotificationUserType with code 4 created successfully for realm: ${realm}`,
        createdNodes,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
