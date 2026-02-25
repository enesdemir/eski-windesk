/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
//import { assignDtoPropToEntity, Neo4jService } from 'sgnm-neo4j/dist';
const exceljs = require('exceljs');
import * as moment from 'moment';
//import { LocalDateTime } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';

export class Entity {
  name: string;
  realm: string;
  canDelete = false;
  key: string = generateUuid();
  // createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  // updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  isActive = true;
  isDeleted = false;
  canDisplay: boolean = true;
  tag: string[] = [];
  description: string;
}

function generateUuid() {
  return uuidv4();
}

function getUTCCurrentDate() {
  let currentDate = moment.tz(moment(), 'UTC').toISOString(true).slice(0, -6);

  return currentDate;
}

import { InfraInterface } from 'src/common/interface/infra.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from 'sgnm-neo4j/dist/constant/relation.direction.enum';
import { assignDtoPropToEntity, Neo4jService } from 'sgnm-neo4j/dist';

@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService, private readonly kafkaService: NestKafkaService) {}

  async createConstraints() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:LanguageMain) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmployeeMain) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:UserMain) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmployeeCard) ASSERT  (node.cardNumber) IS UNIQUE',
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

      const infraNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Infra', realm: 'Signum' },
        ['Infra'],
      );
      const classificationNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Classification', realm: 'Signum' },
        ['Classification'],
      );
      await this.neo4jService.addRelations(classificationNode.identity.low, infraNode.identity.low);

      const employeeCategoryTR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Çalışan Kategorisi',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'tr',
        },
        ['EmployeeCategory_tr'],
      );
      const employeeCategoryEN = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'en',
        },
        ['EmployeeCategory_en'],
      );
      const employeeCategoryAR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'ar',
        },
        ['EmployeeCategory_ar'],
      );
      await this.neo4jService.addRelations(employeeCategoryTR.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryEN.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryAR.identity.low, classificationNode.identity.low);

      const employeeStatusTR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Çalışan Statüsü',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'tr',
        },
        ['EmployeeStatu_tr'],
      );
      const employeeStatusEN = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Status',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'en',
        },
        ['EmployeeStatu_en'],
      );
      const employeeStatusAR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Status',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'ar',
        },
        ['EmployeeStatu_ar'],
      );
      await this.neo4jService.addRelations(employeeStatusTR.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeStatusEN.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeStatusAR.identity.low, classificationNode.identity.low);

      const languagesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isActive: true, name: 'Languages', realm: 'Signum' },
        ['LanguageMain'],
      );
      await this.neo4jService.addRelations(languagesNode.identity.low, infraNode.identity.low);

      const languageTR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Türkçe', realm: 'Signum', canCopied: true, isRoot: true },
        ['Tr', 'Lang'],
      );

      const languageEN = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'English', realm: 'Signum', canCopied: true, isRoot: true },
        ['En', 'Lang'],
      );

      const languageAR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Arabic', realm: 'Signum', canCopied: true, isRoot: true },
        ['Ar', 'Lang'],
      );

      await this.neo4jService.addRelations(languageTR.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageEN.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageAR.identity.low, languagesNode.identity.low);

      const employeeMainNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isActive: true, name: 'EmployeeMain', realm: 'Signum' },
        ['EmployeeMain'],
      );
      await this.neo4jService.addRelations(employeeMainNode.identity.low, infraNode.identity.low);

      const userMainNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, isActive: true, name: 'UserMain', realm: 'Signum' },
        ['UserMain'],
      );
      await this.neo4jService.addRelations(userMainNode.identity.low, infraNode.identity.low);
    } catch (error) {
      console.log(error);
    }
  }
  async createOrganizationNodes(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length > 0) {
        return 'realm must be uniq';
      }

      const entity = new Entity();
      entity.realm = realm;

      const classification = new Entity();
      classification.realm = realm;

      const languageMain = new Entity();
      languageMain.realm = realm;

      const employeeMain = new Entity();
      employeeMain.realm = realm;

      const userMain = new Entity();
      userMain.realm = realm;

      const organizationInfo = {
        name: realm,
      };

      const classificationInfo = {
        name: realm + 'Classification',
      };
      const languageMainInfo = {
        name: realm + 'LanguageMain',
      };

      const employeeMainInfo = {
        name: realm + 'EmployeeMain',
      };
      const userMainInfo = {
        name: realm + 'UserMain',
      };

      const finalOrganizationObject = assignDtoPropToEntity(entity, organizationInfo);
      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalLanguageMainObject = assignDtoPropToEntity(languageMain, languageMainInfo);
      const finalEmployeeMainObject = assignDtoPropToEntity(employeeMain, employeeMainInfo);
      const finalUserMainObject = assignDtoPropToEntity(userMain, userMainInfo);

      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const languageMainNode = await this.neo4jService.createNode(finalLanguageMainObject, [
        Neo4jLabelEnum.LANGUAGE_MAIN,
      ]);
      const employeeMainNode = await this.neo4jService.createNode(finalEmployeeMainObject, [
        Neo4jLabelEnum.EMPLOYEE_MAIN,
      ]);
      const userMainNode = await this.neo4jService.createNode(finalUserMainObject, [Neo4jLabelEnum.USER_MAIN]);

      //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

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
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        languageMainNode.identity.low,
        languageMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        employeeMainNode.identity.low,
        employeeMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        userMainNode.identity.low,
        userMainNode.labels,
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
    } catch (error) {
      throw error;
    }
  }

  async createConstraints1() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = ['CREATE CONSTRAINT IF NOT EXISTS ON (node:UserMain) ASSERT  (node.realm) IS UNIQUE'];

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
  async create1(header) {
    try {
      const { realm } = header;
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Infra'], { realm: 'Signum' });

      if (realmUniqness.length == 0) {
        throw new HttpException('infra root node not found', 400);
      }
      const infraNode = realmUniqness[0].get('n');

      const userMainNodeQuery = await this.neo4jService.findByLabelAndFilters(
        ['UserMain'],
        { realm: 'Signum', isDeleted: false },
        [],
      );
      let userMainNode;
      if (userMainNodeQuery?.length > 0) {
        userMainNode = userMainNodeQuery[0].get('n');
      } else {
        userMainNode = await this.neo4jService.createNode(
          { canDelete: false, isDeleted: false, isActive: true, name: 'UserMain', realm: 'Signum' },
          ['UserMain'],
        );
        await this.neo4jService.addRelations(userMainNode.identity.low, infraNode.identity.low);
      }

      const classificationNode = await this.neo4jService.findByLabelAndFilters(['Classification'], { realm: 'Signum' });
      const employeeStatusTR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Çalışan Statüsü',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'tr',
        },
        ['EmployeeStatu_tr'],
      );
      const employeeStatusEN = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Status',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'en',
        },
        ['EmployeeStatu_en'],
      );
      const employeeStatusAR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Status',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'ar',
        },
        ['EmployeeStatu_ar'],
      );
      await this.neo4jService.addRelations(employeeStatusTR.identity.low, classificationNode[0].get('n').identity.low);
      await this.neo4jService.addRelations(employeeStatusEN.identity.low, classificationNode[0].get('n').identity.low);
      await this.neo4jService.addRelations(employeeStatusAR.identity.low, classificationNode[0].get('n').identity.low);
    } catch (error) {
      console.log(error);
    }
  }

  async createOrganizationNodes1(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length == 0) {
        throw new HttpException('infra root node not found', 400);
      }

      const userMainNodeQuery = await this.neo4jService.findByLabelAndFilters(
        ['UserMain'],
        { realm, isDeleted: false },
        [],
      );
      let userMainNode;
      if (userMainNodeQuery?.length > 0) {
        userMainNode = userMainNodeQuery[0].get('n');
      } else {
        const userMain = new Entity();
        userMain.realm = realm;

        const userMainInfo = {
          name: realm + 'UserMain',
        };

        const finalUserMainObject = assignDtoPropToEntity(userMain, userMainInfo);

        //create  node with multi or single label
        const userMainNode = await this.neo4jService.createNode(finalUserMainObject, [Neo4jLabelEnum.USER_MAIN]);

        await this.neo4jService.addRelations(userMainNode.identity.low, realmUniqness[0]?.get('n').identity.low);
      }

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['Infra'],
        { realm: 'Signum' },
        [Neo4jLabelEnum.CLASSIFICATION],
        {},
      );
      const userMainInfo = {
        name: realm + 'UserMain',
      };

      infraFirstLevelChildren.map(async (node) => {
        const replicableNodes1 = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        replicableNodes1.forEach((element) => {
          console.log(element);
        });
        const replicableNodes = replicableNodes1.filter(
          (item) =>
            item.get('children').labels.includes('EmployeeStatu_tr') ||
            item.get('children').labels.includes('EmployeeStatu_en') ||
            item.get('children').labels.includes('EmployeeStatu_ar'),
        );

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
    } catch (error) {
      throw error;
    }
  }
}
