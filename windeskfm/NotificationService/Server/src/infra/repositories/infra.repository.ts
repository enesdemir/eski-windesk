/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { InfraInterface } from 'src/common/interface/infra.interface';

@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService) {}
  async createConstraints() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmailTemplates) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmailTemplates) ASSERT (node.key) IS UNIQUE',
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
        {
          canDelete: false,
          isDeleted: false,
          name: 'Infra',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Infra'],
      );
      const emailTemplatesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'EmailTemplates',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['EmailTemplates'],
      );

      const NotificationActionsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'NotificationActions',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['NotificationActions'],
      );

      const NotificationUserTypesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'NotificationUserTypes',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['NotificationUserTypes'],
      );

      const MobileNotificationTemplatesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'MobileNotificationTemplates',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['MobileNotificationTemplates'],
      );

      //? create

      await this.neo4jService.addRelations(emailTemplatesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(NotificationActionsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(NotificationUserTypesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(MobileNotificationTemplatesNode.identity.low, infraNode.identity.low);

      return infraNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
