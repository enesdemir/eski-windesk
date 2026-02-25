/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { InfraInterface } from 'src/common/interface/infra.interface';
const exceljs = require('exceljs');
import * as path from 'path';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService, private readonly kafkaService: NestKafkaService) {}
  async createConstraints() {
    try {
      const neo4Transaction = await this.neo4jService.beginTransaction();
      const constraintArr = [
        'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
        'CREATE CONSTRAINT IF NOT EXISTS ON (node:Types) ASSERT  (node.realm) IS UNIQUE',
        'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
        'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
        'CREATE CONSTRAINT IF NOT EXISTS ON (node:Resources) ASSERT (node.realm) IS UNIQUE',
      ];
      /*  
      addRelationByIdWithRelationNameAndFilters(
    first_node_id: number,
    first_node_labels: string[] = [''],
    first_node_filters: object = {},
    second_node_id: number,
    second_node_labels: string[] = [''],
    second_node_filters: object = {},
    relation_name: string,
    relation_properties: object = {},
    relation_direction: RelationDirection = RelationDirection.RIGHT,
    databaseOrTransaction?: string,
  )
      */
      constraintArr.forEach((element) => {
        neo4Transaction
          .run(element)
          .then((res) => {})
          .catch((err) => {
            console.log(err);
            neo4Transaction.rollback();
            throw new HttpException(err, 400);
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
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async create() {
    //create  node with multi or single label
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Infra'], { realm: 'Signum' });

      if (realmUniqness.length > 0) {
        throw new HttpException('realm must bu uniqe for Root node', 400);
      }
      const infraNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Infra', realm: 'Signum', nodeType: 'Infra' },
        ['Infra'],
      );
      const classificationNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Classification', realm: 'Signum', nodeType: 'Classification' },
        ['Classification'],
      );
      const assetNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Asset', realm: 'Signum', nodeType: 'Asset' },
        ['Asset'],
      );
      const configNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'System Config', realm: 'Signum', nodeType: 'Config' },
        ['System_Config'],
      );

      const decisionModelNotationsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DecisionModelNotations',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['DecisionModelNotations'],
      );

      // const sapTr = await this.neo4jService.createNode(
      //   {name:"SAP",realm:"Signum",isRoot:true,language:"tr", isDeleted:false, isActive:true, canDelete:false,canCopied:true},
      //   ['Sap_tr']
      // );

      const resourcesNode = await this.neo4jService.createNode(
        {
          name: 'Resources',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Resources'],
      );

      const servicesNode = await this.neo4jService.createNode(
        {
          name: 'Services',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Services'],
      );

      const satNode = await this.neo4jService.createNode(
        {
          name: 'Sat',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Sat'],
      );

      const blockHeadersNode = await this.neo4jService.createNode(
        {
          name: 'BlockHeaders',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['BlockHeaders'],
      );
      const satHeadersNode = await this.neo4jService.createNode(
        {
          name: 'SatHeaders',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['SatHeaders'],
      );

      const blockRequestsNode = await this.neo4jService.createNode(
        {
          name: 'BlockRequests',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['BlockRequests'],
      );
      const satRequestsNode = await this.neo4jService.createNode(
        {
          name: 'SatRequests',
          realm: 'Signum',
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['SatRequests'],
      );
      const cronJobsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CronJobs',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['CronJobs'],
      );

      await this.neo4jService.addRelations(cronJobsNode.identity.low, infraNode.identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        blockHeadersNode.identity.low,
        blockHeadersNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        satHeadersNode.identity.low,
        satHeadersNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        blockRequestsNode.identity.low,
        blockRequestsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        satRequestsNode.identity.low,
        satRequestsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        infraNode.identity.low,
        infraNode.labels,
        { isDeleted: false },
        satNode.identity.low,
        satNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        servicesNode.identity.low,
        servicesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   classificationNode.identity.low,
      //   {},
      //   infraNode.identity.low,
      //   {},
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   classificationNode.identity.low,
      //   classificationNode.labels,
      //   {isDeleted: false},
      //   sapTr.identity.low,
      //   sapTr.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        infraNode.identity.low,
        infraNode.labels,
        { isDeleted: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      // await this.neo4jService.addParentRelationByIdAndFilters(assetNode.identity.low, {}, infraNode.identity.low, {});
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        infraNode.identity.low,
        infraNode.labels,
        { isDeleted: false },
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      // await this.neo4jService.addParentRelationByIdAndFilters(configNode.identity.low, {}, infraNode.identity.low, {});
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        infraNode.identity.low,
        infraNode.labels,
        { isDeleted: false },
        configNode.identity.low,
        configNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        infraNode.identity.low,
        infraNode.labels,
        { isDeleted: false },
        decisionModelNotationsNode.identity.low,
        decisionModelNotationsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      // const assetTypesNodeEN = await this.neo4jService.createNode(
      //   { canDelete: false, isDeleted: false, canCopied: true, isActive: true, isRoot: true, name: 'Asset Type', realm: 'Signum' },
      //   ['AssetType_en'],
      // );
      // const assetTypesNodeTR = await this.neo4jService.createNode(
      //   { canDelete: false, isDeleted: false, canCopied: true, isActive: true, isRoot: true, name: 'Asset Type', realm: 'Signum' },
      //   ['AssetType_tr'],
      // );

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   classificationNode.identity.low,
      //   classificationNode.labels,
      //   {isDeleted: false},
      //   assetTypesNodeEN.identity.low,
      //   assetTypesNodeEN.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   classificationNode.identity.low,
      //   classificationNode.labels,
      //   {isDeleted: false},
      //   assetTypesNodeTR.identity.low,
      //   assetTypesNodeTR.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )

      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   assetTypesNodeEN.identity.low,
      //   {},
      //   classificationNode.identity.low,
      //   {},
      // );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   assetTypesNodeTR.identity.low,
      //   {},
      //   classificationNode.identity.low,
      //   {},
      // );

      // const fixedAssetTypeNodeEN = await this.neo4jService.createNode(
      //   {
      //     canDelete: true,
      //     isDeleted: false,
      //     canDisplay: true,
      //     name: 'Fixed',
      //     code: 'AssetType1',
      //     isActive: true,
      //     language: 'en',
      //   },
      //   ['AssetType'],
      // );
      // const moveableAssetTypeNodeEN = await this.neo4jService.createNode(
      //   {
      //     canDelete: true,
      //     isDeleted: false,
      //     canDisplay: true,
      //     name: 'Moveable',
      //     code: 'AssetType2',
      //     isActive: true,
      //     language: 'en',
      //   },
      //   ['AssetType'],
      // );

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   assetTypesNodeEN.identity.low,
      //   assetTypesNodeEN.labels,
      //   {isDeleted: false},
      //   fixedAssetTypeNodeEN.identity.low,
      //   fixedAssetTypeNodeEN.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   assetTypesNodeEN.identity.low,
      //   assetTypesNodeEN.labels,
      //   {isDeleted: false},
      //   moveableAssetTypeNodeEN.identity.low,
      //   moveableAssetTypeNodeEN.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )

      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   fixedAssetTypeNodeEN.identity.low,
      //   {},
      //   assetTypesNodeEN.identity.low,
      //   {},
      // );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   moveableAssetTypeNodeEN.identity.low,
      //   {},
      //   assetTypesNodeEN.identity.low,
      //   {},
      // );

      // const fixedAssetTypeNodeTR = await this.neo4jService.createNode(
      //   {
      //     canDelete: true,
      //     isDeleted: false,
      //     canDisplay: true,
      //     name: 'Sabit',
      //     code: 'AssetType1',
      //     isActive: true,
      //     language: 'tr',
      //   },
      //   ['AssetType'],
      // );
      // const moveableAssetTypeNodeTR = await this.neo4jService.createNode(
      //   {
      //     canDelete: true,
      //     isDeleted: false,
      //     canDisplay: true,
      //     name: 'Hareketli',
      //     code: 'AssetType2',
      //     isActive: true,
      //     language: 'tr',
      //   },
      //   ['AssetType'],
      // );

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   assetTypesNodeTR.identity.low,
      //   assetTypesNodeTR.labels,
      //   {isDeleted: false},
      //   fixedAssetTypeNodeTR.identity.low,
      //   fixedAssetTypeNodeTR.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   assetTypesNodeTR.identity.low,
      //   assetTypesNodeTR.labels,
      //   {isDeleted: false},
      //   moveableAssetTypeNodeTR.identity.low,
      //   moveableAssetTypeNodeTR.labels,
      //   {isDeleted: false},
      //   RelationName.PARENT_OF,
      //   {isDeleted: false},
      //   RelationDirection.RIGHT
      // )
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   fixedAssetTypeNodeTR.identity.low,
      //   {},
      //   assetTypesNodeTR.identity.low,
      //   {},
      // );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   moveableAssetTypeNodeTR.identity.low,
      //   {},
      //   assetTypesNodeTR.identity.low,
      //   {},
      // );

      const languageConfigNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          nodesCanDelete: true,
          name: 'LanguageConfig',
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
        },
        ['Language_Config'],
      );

      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   languageConfigNode.identity.low,
      //   {},
      //   configNode.identity.low,
      //   {},
      // );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        configNode.identity.low,
        configNode.labels,
        { isDeleted: false },
        languageConfigNode.identity.low,
        languageConfigNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const languageTRNode = await this.neo4jService.createNode(
        {
          canDelete: true,
          isDeleted: false,
          name: 'tr',
          realm: 'Signum',
          isActive: true,
        },
        [],
      );

      const languageENNode = await this.neo4jService.createNode(
        {
          canDelete: true,
          isDeleted: false,
          name: 'en',
          realm: 'Signum',
          isActive: true,
        },
        [],
      );
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   languageTRNode.identity.low,
      //   {},
      //   languageConfigNode.identity.low,
      //   {},
      // );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        languageConfigNode.identity.low,
        languageConfigNode.labels,
        { isDeleted: false },
        languageTRNode.identity.low,
        languageTRNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   languageENNode.identity.low,
      //   {},
      //   languageConfigNode.identity.low,
      //   {},
      // );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        languageConfigNode.identity.low,
        languageConfigNode.labels,
        { isDeleted: false },
        languageENNode.identity.low,
        languageENNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const typesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Types', realm: 'Signum' },
        ['Types'],
      );

      // await this.neo4jService.updateByIdAndFilter(typesNode.identity.low, {}, [], { id: typesNode.identity.low });
      await this.neo4jService.updateByIdAndFilter(typesNode.identity.low, typesNode.labels, { isDeleted: false }, [], {
        id: typesNode.identity.low,
      });

      const systemsNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, canCopied: true, isRoot: true, name: 'Systems', realm: 'Signum' },
        ['Systems'],
      );
      // await this.neo4jService.updateByIdAndFilter(systemsNode.identity.low, {}, [], { id: systemsNode.identity.low });
      await this.neo4jService.updateByIdAndFilter(
        systemsNode.identity.low,
        systemsNode.labels,
        { isDeleted: false },
        [],
        { id: systemsNode.identity.low },
      );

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
      // await this.neo4jService.addParentRelationByIdAndFilters(systemsNode.identity.low, {}, assetNode.identity.low, {});
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        assetNode.identity.low,
        assetNode.labels,
        { isDeleted: false },
        systemsNode.identity.low,
        systemsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      //await this.importDefaultValuesOfAssetClassification()

      //EXcel ile yükleneceğinden iptal edildi

      //   const durationUnitEN = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted: false,
      //       name: 'DurationUnit',
      //       realm: 'Signum',
      //       isRoot: true,
      //       canCopied: true,
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit_en'],
      //   );
      //   const durationUnitTR = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted: false,
      //       name: 'DurationUnit',
      //       realm: 'Signum',
      //       isRoot: true,
      //       canCopied: true,
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit_tr'],
      //   );

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     classificationNode.identity.low,
      //     classificationNode.labels,
      //     {isDeleted: false},
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     classificationNode.identity.low,
      //     classificationNode.labels,
      //     {isDeleted: false},
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //  // await this.neo4jService.addParentRelationByIdAndFilters(durationUnitEN.identity.low, {}, classificationNode.identity.low,{});
      //   //await this.neo4jService.addParentRelationByIdAndFilters(durationUnitTR.identity.low, {}, classificationNode.identity.low,{});

      //   const durationUnit1EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'as required',
      //       code: 'DurationUnit1',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit2EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'day',
      //       code: 'DurationUnit2',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit3EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'minute',
      //       code: 'DurationUnit3',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit4EN= await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'month',
      //       code: 'DurationUnit4',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit5EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'quarter',
      //       code: 'DurationUnit5',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit6EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'week',
      //       code: 'DurationUnit6',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit7EN = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'year',
      //       code: 'DurationUnit7',
      //       isActive: true,
      //       language: 'en',
      //     },
      //     ['DurationUnit'],
      //   );

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit1EN.identity.low,
      //     durationUnit1EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit2EN.identity.low,
      //     durationUnit2EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit3EN.identity.low,
      //     durationUnit3EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit4EN.identity.low,
      //     durationUnit4EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit5EN.identity.low,
      //     durationUnit5EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit6EN.identity.low,
      //     durationUnit6EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitEN.identity.low,
      //     durationUnitEN.labels,
      //     {isDeleted: false},
      //     durationUnit7EN.identity.low,
      //     durationUnit7EN.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   //await this.neo4jService.addParentRelationByIdAndFilters(durationUnit1EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit2EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit3EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit4EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit5EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit6EN.identity.low, {}, durationUnitEN.identity.low,{});
      //   // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit7EN.identity.low, {}, durationUnitEN.identity.low,{});

      //   const durationUnit1TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Gerektiğince',
      //       code: 'DurationUnit1',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit2TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Gün',
      //       code: 'DurationUnit2',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit3TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Dakika',
      //       code: 'DurationUnit3',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit4TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Ay',
      //       code: 'DurationUnit4',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit5TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Çeyrek',
      //       code: 'DurationUnit5',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit6TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Hafta',
      //       code: 'DurationUnit6',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );
      //   const durationUnit7TR = await this.neo4jService.createNode(
      //     {
      //       canDelete: true,
      //       canDisplay: true,
      //       isDeleted: false,
      //       name: 'Yıl',
      //       code: 'DurationUnit7',
      //       isActive: true,
      //       language: 'tr',
      //     },
      //     ['DurationUnit'],
      //   );

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit1TR.identity.low,
      //     durationUnit1TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit2TR.identity.low,
      //     durationUnit2TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit3TR.identity.low,
      //     durationUnit3TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit4TR.identity.low,
      //     durationUnit4TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit5TR.identity.low,
      //     durationUnit5TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit6TR.identity.low,
      //     durationUnit6TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )
      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     durationUnitTR.identity.low,
      //     durationUnitTR.labels,
      //     {isDeleted: false},
      //     durationUnit7TR.identity.low,
      //     durationUnit7TR.labels,
      //     {isDeleted: false},
      //     RelationName.PARENT_OF,
      //     {isDeleted: false},
      //     RelationDirection.RIGHT
      //   )

      await this.importDefaultValuesOfAssetClassification();

      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit1TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit2TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit3TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit4TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit5TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit6TR.identity.low, {}, durationUnitTR.identity.low,{});
      // await this.neo4jService.addParentRelationByIdAndFilters(durationUnit7TR.identity.low, {}, durationUnitTR.identity.low,{});

      return infraNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //berkay
  async importClassificationFromExcel(file: Express.Multer.File, language: string) {
    try {
      const realmName = 'Signum';

      let checkClassification1 = await this.neo4jService.findByLabelAndFilters([`DurationUnits_${language}`], {
        realm: realmName,
      });
      let checkClassification2 = await this.neo4jService.findByLabelAndFilters([`AssetTypes_${language}`], {
        realm: realmName,
      });
      let checkClassification3 = await this.neo4jService.findByLabelAndFilters([`OmniClass23_${language}`], {
        realm: realmName,
      });

      let checkClassification4 = await this.neo4jService.findByLabelAndFilters([`OmniClass21_${language}`], {
        realm: realmName,
      });
      //console.log(checkClassification1.length==0 && checkClassification2.length==0 && checkClassification3.length==0);

      if (
        checkClassification1.length == 0 &&
        checkClassification2.length == 0 &&
        checkClassification3.length == 0 &&
        checkClassification4.length == 0
      ) {
        let durationUnit: any;
        let assetType: any;
        let categoryProduct: any;
        let categoryElement: any;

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

          // columnsLength = book.getWorksheet(20)._columns?.length; //column length of specific sheet

          //we got what we want
          assetType = sheet.getColumn(3).values;
          durationUnit = sheet.getColumn(13).values;
          categoryProduct = sheet.getColumn(7).values;
          categoryElement = sheet.getColumn(6).values;
        });

        let classificationsWithoutCode = [assetType, durationUnit];
        let classifications = [categoryProduct, categoryElement];

        /////////// process of classifications with code ////////////////////////////////
        for (let i = 0; i < classifications.length; i++) {
          let data = [];

          for (let index = 2; index < classifications[i].length; index++) {
            const element = classifications[i][index].split(new RegExp(/\s{3,}|:\s/g));

            data.push(element);
          }
          for (let i = 0; i < data.length; i++) {
            data[i][0] = data[i][0].replace(/ /g, '-');
          }

          let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

          data.sort(collator.compare[0]);

          ////// add digits to codes /////
          for (let index = 0; index < data.length; index++) {
            data[index][0] = data[index][0].replaceAll('-', '');
          }
          let long = await Math.max(...data.map((val) => val[0].length));

          for (let index = 0; index < data.length; index++) {
            if (data[index][0].length == 4) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 4) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 6) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 6) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 8) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 8) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 10) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 10) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 12) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 12) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 14) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 14) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            } else if (data[index][0].length == 16) {
              data[index][0] = data[index][0].match(/.{2}/g);
              for (let i = 0; i < (long - 16) / 2; i++) {
                data[index][0].push(['00']);
              }
              data[index][0] = data[index][0].join('-');
            }
          }
          let classificationName = `OmniClass${data[0][0].slice(0, 2)}`;

          let newClassification = [];
          let codearray = [];

          for (let q = 0; q < data.length; q++) {
            let parentcode = '';
            let z = 0;
            codearray = await data[q][0].split('-');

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

            let codestr = '';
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
              name: data[q][1],
              key: generateUuid(),
              isDeleted: false,
              isActive: true,
              canDelete: true,
              canDisplay: true,
            };

            newClassification.push(dto);
          }

          ///////// the process start here //////////////////////////////////

          // let cypher = `MATCH (a:Infra {realm:"${realmName}"})-[:PARENT_OF]->(n:Classification {realm:"${realmName}"}) MERGE (b:${classificationName}_${language} {code:"${newClassification[0].parentCode}",isActive: true,name:"${classificationName}",isDeleted:${newClassification[i].isDeleted},canCopied:true,canDelete:false,realm:"${realmName}",isRoot:true,canDisplay:true,language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
          // let data = await this.neo4jService.write(cypher);

          // for (let i = 0; i < newClassification.length; i++) {
          //   let cypher2 = `MATCH (n:${classificationName}_${language}) where n.code="${newClassification[i].parentCode}" MERGE (b:${classificationName}_${language} {code:"${newClassification[i].code}",parentCode:"${newClassification[i].parentCode}",name:"${newClassification[i].name}",isDeleted:${newClassification[i].isDeleted},isActive:${newClassification[i].isActive},canDelete:${newClassification[i].canDelete},canDisplay:${newClassification[i].canDisplay},language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
          //   let data2 = await this.neo4jService.write(cypher2);
          // }
        }

        /////////////// process of classfications without code ////////////////////////////////////////////////////////////////
        let deneme4 = [];

        for (let i = 0; i < classificationsWithoutCode.length; i++) {
          let deneme5 = [];
          let dto = {};
          for (let index = 1; index < classificationsWithoutCode[i].length; index++) {
            dto = {
              name: classificationsWithoutCode[i][index],
              isDeleted: false,
              isActive: true,
              canDelete: true,
              canDisplay: true,
              code: `${classificationsWithoutCode[i][1]}${index - 1}`,
            };
            deneme5.push(dto);
          }
          deneme4.push(deneme5);
        }

        for (let i = 0; i < deneme4.length; i++) {
          let cypher = `MATCH (n:Classification {realm:"${realmName}"}) MERGE (b:${
            deneme4[i][0].name
          }_${language} {name:"${deneme4[i][0].name}",isDeleted:${
            deneme4[i][0].isDeleted
          },key:"${generateUuid()}",realm:"${realmName}",canDelete:false,isActive:true,canCopied:true,isRoot:true,canDisplay:true,language:"${language}"})  MERGE (n)-[:PARENT_OF]->(b)`;
          await this.neo4jService.write(cypher);

          for (let index = 1; index < deneme4[i].length; index++) {
            let { name, code, isDeleted, canDelete, canDisplay, isActive } = deneme4[i][index];

            let cypher3 = `MATCH (n:${deneme4[i][0].name}s_${language} {isDeleted:false}) MERGE (b:${
              deneme4[i][0].name
            } {code:"${code}",name:"${name}",isDeleted:${isDeleted},key:"${generateUuid()}",canDelete:${canDelete}, \
            canDisplay:${canDisplay},language:"${language}",isActive:${isActive}})  MERGE (n)-[:PARENT_OF]->(b)`;
            await this.neo4jService.write(cypher3);
          }
        }
      } else {
        throw new HttpException('Bu classificationlar bulunuyor', 400);
      }
    } catch (error) {
      throw new HttpException({ message: error.message, code: error.status }, error.status);
    }
  }
  //berkay
  async importDefaultValuesOfAssetClassification() {
    try {
      const filePath = path.resolve(__dirname, '..', '..', 'files', 'infra-asset.xlsx');

      const workbook = new exceljs.Workbook();
      const content = await workbook.xlsx.readFile(filePath);

      let columnLength = content['_worksheets'][1]['_columns'].length;

      let classificationNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, realm: 'Signum' },
        [],
      );

      let firstColumn = [];
      let classifications = [];
      let classifications2 = [];

      for (let a = 0; a < 2; a++) {
        firstColumn.push(content['_worksheets'][1]['_columns'][a].values);
      }

      for (let k = 2; k < 8; k++) {
        classifications.push(content['_worksheets'][1]['_columns'][k].values);
      }
      for (let v = 8; v < 10; v++) {
        classifications2.push(content['_worksheets'][1]['_columns'][v].values);
      }

      for (let j = 0; j < firstColumn.length; j++) {
        let data = [];
        let [name, language] = firstColumn[j][1].split('_');

        for (let index = 2; index < firstColumn[j].length; index++) {
          const [code, ...name] = firstColumn[j][index].split(new RegExp(/:/g));
          let arr = [code, name.join(': ')];
          data.push(arr);
        }

        let newClassification = [];

        //  for (let q = 0; q < data.length; q++) {

        //   let dto = {
        //     code: data[q][0],
        //     name: data[q][1],
        //     isDeleted: false,
        //     isActive: true,
        //     canDelete: true,
        //     canDisplay: true,
        //   };
        //   newClassification.push(dto);
        // }

        const mainNode = await this.neo4jService.createNode(
          {
            canDelete: false,
            isDeleted: false,
            name,
            realm: 'Signum',
            isRoot: true,
            canCopied: true,
            isActive: true,
            language,
          },
          [name + '_' + language],
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          classificationNode[0].get('n').identity.low,
          [''],
          { isDeleted: false },
          mainNode.identity.low,
          [''],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        for (let index = 2; index < data.length; index++) {
          //let [childCode,childValue]= data[index].split(":");
          let node = await this.neo4jService.createNode(
            {
              canDelete: true,
              canDisplay: true,
              isDeleted: false,
              name: data[index][1],
              code: data[index][0],
              isActive: true,
              language,
            },
            [name],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            mainNode.identity.low,
            [''],
            { isDeleted: false },
            node.identity.low,
            [''],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      for (let j = 0; j < classifications.length; j++) {
        let data = [];
        let [name, language] = classifications[j][1].split('_');

        for (let index = 2; index < classifications[j].length; index++) {
          const [code, ...name] = classifications[j][index].split(new RegExp(/:/g));
          let arr = [code, name.join(': ')];
          data.push(arr);
        }

        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < data.length; q++) {
          let parentcode = '';
          var z = 0;
          codearray = await data[q][0].split('-');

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
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00-00';
              }
            } else if (z == 6) {
              for (let i = 0; i < codearray.length - 7; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00-00-00';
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
            name: data[q][1],
            isDeleted: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }

        let params = {
          code: newClassification[0].parentCode,
          name: name,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: 'Signum',
          isRoot: true,
          canDisplay: true,
          isActive: true,
          language: language,
        };
        let mainNode = await this.neo4jService.createNode(params, [classifications[j][1]]);

        //  await this.neo4jService.addRelations(mainNode.identity.low, classificationNode.identity.low);
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          classificationNode[0].get('n').identity.low,
          [''],
          { isDeleted: false },
          mainNode.identity.low,
          [''],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            parentCode: newClassification[i].parentCode,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            canDisplay: newClassification[i].canDisplay,
            language: language,
            realm: 'Signum',
          };

          let node = await this.neo4jService.createNode(params, [name]);

          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: node.properties.parentCode, language: node.properties.language },
            [],
          );

          //await this.neo4jService.addRelations(node.identity.low, parent[0]['_fields'][0]['identity'].low);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            { isDeleted: false },
            node.identity.low,
            [''],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      for (let j = 0; j < classifications2.length; j++) {
        let data = [];
        let [name, language] = classifications2[j][1].split('_');

        for (let b = 2; b < classifications2[j].length; b++) {
          const [code, ...name] = classifications2[j][b].split(new RegExp(/: /g));
          let arr = [code, name.join(': ')];

          data.push(arr);
        }

        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < data.length; q++) {
          let parentcode = '';
          var z = 0;
          codearray = await data[q][0].split('-');

          for (let j = 0; j < codearray.length; j++) {
            if (codearray[j] == '000') {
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
              parentcode = parentcode + '-' + '000';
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
              parentcode = parentcode + '-' + '000-000';
            } else if (z == 2) {
              for (let i = 0; i < codearray.length - 3; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '000-000-000';
            } else if (z == 3) {
              for (let i = 0; i < codearray.length - 4; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000';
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
                parentcode = '000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000';
              }
            } else if (z == 5) {
              for (let i = 0; i < codearray.length - 6; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00-00';
              }
            } else if (z == 6) {
              for (let i = 0; i < codearray.length - 7; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000-000-000';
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
            parentCode: parentcode.length < codestr.length ? parentcode + '-000' : parentcode,
            name: data[q][1],
            isDeleted: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }

        let params = {
          code: newClassification[0].parentCode,
          name: name,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: 'Signum',
          isRoot: true,
          canDisplay: true,
          isActive: true,
          language: language,
        };
        let mainNode = await this.neo4jService.createNode(params, [classifications2[j][1]]);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          classificationNode[0].get('n').identity.low,
          [''],
          { isDeleted: false },
          mainNode.identity.low,
          [''],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            parentCode: newClassification[i].parentCode,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            canDisplay: newClassification[i].canDisplay,
            language: language,
            realm: 'Signum',
          };

          let node = await this.neo4jService.createNode(params, [name]);

          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: node.properties.parentCode, language: node.properties.language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            { isDeleted: false },
            node.identity.low,
            [''],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      for (let i = 10; i < columnLength; i++) {
        let array = content['_worksheets'][1]['_columns'][i].values as Array<string>;

        let [name, language] = array[1].split('_');
        const mainNode = await this.neo4jService.createNode(
          {
            canDelete: false,
            isDeleted: false,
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
          let node = await this.neo4jService.createNode(
            {
              canDelete: true,
              canDisplay: true,
              isDeleted: false,
              name: childValue,
              code: childCode + (index - 1),
              isActive: true,
              language,
            },
            [name],
          );

          //await this.neo4jService.addRelations(node.identity.low, mainNode.identity.low);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            mainNode.identity.low,
            [''],
            { isDeleted: false },
            node.identity.low,
            [''],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
        //await this.neo4jService.addRelations(mainNode.identity.low, classificationNode.identity.low);
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          classificationNode[0].get('n').identity.low,
          [''],
          { isDeleted: false },
          mainNode.identity.low,
          [''],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }
    } catch (error) {
      throw new HttpException(error.message, 400);
    }
  }
}
