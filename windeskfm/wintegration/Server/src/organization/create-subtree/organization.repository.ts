import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import { Classification } from './entity/organization.entity';
import { v4 as uuidv4 } from 'uuid';
import { WintegrationOrganizationInterface } from 'src/common/interface/wintegration.organization.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

function generateUuid() {
  return uuidv4();
}
@Injectable()
export class OrganizationRepository implements WintegrationOrganizationInterface<any> {
  constructor(private readonly neo4jService: Neo4jService) {}

  async createClassifications(header) {
    try {
      const { realm, language } = header;

      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, realm },
        [],
      );
      // YYS Priority
      const priorityTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Öncelik',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Priorities_tr'],
      );

      const priorityEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Priorities',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Priorities_en'],
      );

      await this.neo4jService.addRelations(priorityTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(priorityEN.identity.low, classification[0].get('n').identity.low);

      const taskPriorityNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority2',
          name: 'Medium',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority3',
          name: 'High',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority4',
          name: 'Emergency - Critical Situation',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority1',
          name: 'Low',
          language: 'en',
        },
        ['TaskPriority'],
      );

      await this.neo4jService.addRelations(taskPriorityNode1EN.identity.low, priorityEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode2EN.identity.low, priorityEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode3EN.identity.low, priorityEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode4EN.identity.low, priorityEN.identity.low);

      const taskPriorityNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority2',
          name: 'Orta',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority3',
          name: 'Yüksek',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority4',
          name: 'Acil - Kritik Durum',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority1',
          name: 'Düşük',
          language: 'tr',
        },
        ['TaskPriority'],
      );

      await this.neo4jService.addRelations(taskPriorityNode1TR.identity.low, priorityTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode2TR.identity.low, priorityTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode3TR.identity.low, priorityTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode4TR.identity.low, priorityTR.identity.low);

      // YYS Request Status
      const requestStatusTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Talep Durumu',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestStatus_tr'],
      );

      const requestStatusEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Request Status',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestStatus_en'],
      );

      await this.neo4jService.addRelations(requestStatusTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(requestStatusEN.identity.low, classification[0].get('n').identity.low);

      const requestStatusNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus1',
          name: 'Open',
          language: 'en',
        },
        ['RequestStatus'],
      );
      const requestStatusNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus2',
          name: 'In Process',
          language: 'en',
        },
        ['RequestStatus'],
      );
      const requestStatusNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus3',
          name: 'Completed',
          language: 'en',
        },
        ['RequestStatus'],
      );
      const requestStatusNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus4',
          name: 'Canceled',
          language: 'en',
        },
        ['RequestStatus'],
      );

      await this.neo4jService.addRelations(requestStatusNode1EN.identity.low, requestStatusEN.identity.low);
      await this.neo4jService.addRelations(requestStatusNode2EN.identity.low, requestStatusEN.identity.low);
      await this.neo4jService.addRelations(requestStatusNode3EN.identity.low, requestStatusEN.identity.low);
      await this.neo4jService.addRelations(requestStatusNode4EN.identity.low, requestStatusEN.identity.low);

      const requestStatusNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus1',
          name: 'Açık',
          language: 'tr',
        },
        ['RequestStatus'],
      );
      const requestStatusNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus2',
          name: 'İşleme Alındı',
          language: 'tr',
        },
        ['RequestStatus'],
      );
      const requestStatusNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus3',
          name: 'Tamamlandı',
          language: 'tr',
        },
        ['RequestStatus'],
      );
      const requestStatusNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestStatus4',
          name: 'İptal',
          language: 'tr',
        },
        ['RequestStatus'],
      );

      await this.neo4jService.addRelations(requestStatusNode1TR.identity.low, requestStatusTR.identity.low);
      await this.neo4jService.addRelations(requestStatusNode2TR.identity.low, requestStatusTR.identity.low);
      await this.neo4jService.addRelations(requestStatusNode3TR.identity.low, requestStatusTR.identity.low);
      await this.neo4jService.addRelations(requestStatusNode4TR.identity.low, requestStatusTR.identity.low);

      //YYS requestType

      const taskRequestTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'İstek türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestType_tr'],
      );

      const taskRequestTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Request type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestType_en'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNodeEN.identity.low, classification[0].get('n').identity.low);

      const taskRequestTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_0',
          name: 'Arıza',
          language: 'tr',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_0',
          name: 'Talep',
          language: 'tr',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_0',
          name: 'Şikayet',
          language: 'tr',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3TR.identity.low, taskRequestTypeNodeTR.identity.low);

      const taskRequestTypeNode1_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_1',
          name: 'Arıza - Elektrik',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_2',
          name: 'Arıza - Su',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_3',
          name: 'Arıza- Isıtma-Soğutma-Havalandırma ',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_4',
          name: 'Arıza- İnşaat',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_5',
          name: 'Arıza- Çevre/Peyzaj',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_6',
          name: 'Arıza- Asansör/Yürüyen Merdiven',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_7',
          name: 'Arıza- Diğer Teknik Konular',
          language: 'tr',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1_1TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_2TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_3TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_4TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_5TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_6TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_7TR.identity.low, taskRequestTypeNode1TR.identity.low);

      const taskRequestTypeNode2_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_1',
          name: 'Talep- Elektrik',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_2',
          name: 'Talep- Su',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_3',
          name: 'Talep- Isıtma-Soğutma-Havalandırma',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_4',
          name: 'Talep-İnşaat',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_5',
          name: 'Talep- Çevre/Peyzaj',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_6',
          name: 'Talep- Sözleşme&Abonelik İşlemleri',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_7',
          name: 'Talep- Diğer Teknik Konular',
          language: 'tr',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode2_1TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_2TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_3TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_4TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_5TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_6TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_7TR.identity.low, taskRequestTypeNode2TR.identity.low);

      const taskRequestTypeNode3_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_1',
          name: 'Şikayet- Personel (Teknik Departman)',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_2',
          name: 'Şikayet- Çevre/Peyzaj',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_3',
          name: 'Şikayet- Isıtma-Soğutma-Havalandırma',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_4',
          name: 'Şikayet- Asansör/Yürüyen Merdiven',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_5',
          name: 'Şikayet- Sözleşme&Abonelik İşlemleri',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_6',
          name: 'Şikayet - Diğer Teknik Konular',
          language: 'tr',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode3_1TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_2TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_3TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_4TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_5TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_6TR.identity.low, taskRequestTypeNode3TR.identity.low);

      //EN
      const taskRequestTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_0',
          name: 'Fault',
          language: 'en',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_0',
          name: 'Request',
          language: 'en',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_0',
          name: 'Complaint',
          language: 'en',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3EN.identity.low, taskRequestTypeNodeEN.identity.low);

      const taskRequestTypeNode1_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_1',
          name: 'Electric',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_2',
          name: 'Water',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_4',
          name: 'İnşaat',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_5',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_6',
          name: 'Elevator/Escalator',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1_7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_7',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1_1EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_2EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_3EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_4EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_5EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_6EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_7EN.identity.low, taskRequestTypeNode1EN.identity.low);

      const taskRequestTypeNode2_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_1',
          name: 'Electric',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_2',
          name: 'Water',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_4',
          name: 'Building',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_5',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_6',
          name: 'Contract & Subscription Transactions',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode2_7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_7',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode2_1EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_2EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_3EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_4EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_5EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_6EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_7EN.identity.low, taskRequestTypeNode2EN.identity.low);

      const taskRequestTypeNode3_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_1',
          name: 'Personnel (Technical Department)',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_2',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_4',
          name: 'Elevator/Escalator',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_5',
          name: 'Contract & Subscription Transactions',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_6',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['RequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode3_1EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_2EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_3EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_4EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_5EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_6EN.identity.low, taskRequestTypeNode3EN.identity.low);

      return 'Success..!';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
