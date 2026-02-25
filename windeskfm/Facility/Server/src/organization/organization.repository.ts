/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
const exceljs = require('exceljs');
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { Facility } from './entities/facility.entity';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class OrganizationRepository {
  constructor(
    private readonly neo4jService: Neo4jService, 
    private readonly kafkaService: NestKafkaService
  ) { }

  async create(createFacilityDto: CreateOrganizationDto) {
    try {
      const { realm } = createFacilityDto;
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      console.log(realmUniqness);
      if (realmUniqness.length > 0) {
        throw new HttpException('realm must bu uniqe for Root node', 400);
      }

      const facility = new Facility();
      facility.realm = realm;
      const structure = new Facility();
      structure.realm = realm;
      const classification = new Facility();
      classification.realm = realm;
      const types = new Facility();
      types.realm = realm;
      const contact = new Facility();
      contact.realm = realm;
      const facilityOperations = new Facility();
      facilityOperations.realm = realm;
      const config = new Facility();
      config.realm = realm;
      const wareHouses = new Facility();
      wareHouses.realm = realm;
      const cronJobs = new Facility();
      cronJobs.realm = realm;

      const organizationInfo = {
        name: realm,
        canDelete: false,
        nodeType: 'Organization',
      };
      const classificationInfo = {
        name: realm + 'Classification',
        canDelete: false,
        nodeType: 'Classification',
      };
      const structureInfo = {
        name: realm + 'Structure',
        canDelete: false,
        nodeType: 'FacilityStructure',
        code: realm,
      };
      const typeInfo = {
        name: realm + 'Type',
        canDelete: false,
        nodeType: 'Type',
      };

      const contactInfo = {
        name: realm + 'Contact',
        canDelete: false,
        nodeType: 'Contact',
      };

      const facilityOperationsInfo = {
        name: realm + 'FacilityOperations',
        canDelete: false,
        nodeType: 'FacilityOperations',
      };

      const configInfo = {
        name: realm + 'Config',
        canDelete: false,
        nodeType: 'Config',
      };

      const wareHousesInfo = {
        name: realm + 'WareHouses',
        canDelete: false,
        nodeType: 'WareHouses',
      };

      const cronJobsInfo = {
        name: realm + 'CronJobs',
        canDelete: false,
        nodeType: 'CronJobs',
      };

      const finalOrganizationObject = assignDtoPropToEntity(facility, organizationInfo);
      const finalStructureObject = assignDtoPropToEntity(structure, structureInfo);
      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalTypesObject = assignDtoPropToEntity(types, typeInfo);
      const finalContactObject = assignDtoPropToEntity(contact, contactInfo);
      const finalConfigObject = assignDtoPropToEntity(config, configInfo);
      const finalWareHousesObject = assignDtoPropToEntity(wareHouses, wareHousesInfo);
      const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
      const finalFacilityOperationsObject = assignDtoPropToEntity(facilityOperations, facilityOperationsInfo);

      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const structureNode = await this.neo4jService.createNode(finalStructureObject, [
        Neo4jLabelEnum.FACILITY_STRUCTURE,
      ]);
      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const typeNode = await this.neo4jService.createNode(finalTypesObject, [Neo4jLabelEnum.TYPES]);
      const contactNode = await this.neo4jService.createNode(finalContactObject, [Neo4jLabelEnum.CONTACTS]);
      const facilityOperationsNode = await this.neo4jService.createNode(finalFacilityOperationsObject, [Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN]);
      const configNode = await this.neo4jService.createNode(finalConfigObject, [Neo4jLabelEnum.SYSTEM_CONFIG]);
      const wareHouseNode = await this.neo4jService.createNode(finalWareHousesObject, [Neo4jLabelEnum.WAREHOUSES]);
      const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);

      await this.neo4jService.addRelations(structureNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(classificationNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(typeNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(contactNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(facilityOperationsNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(configNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(wareHouseNode.identity.low, organizationNode.identity.low);
      await this.neo4jService.addRelations(cronJobsNode.identity.low, organizationNode.identity.low);

      //const infraFirstLevelChildren = await this.getFirstLvlChildren('Infra', 'Signum');

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Infra'],
        { realm: 'Signum' },
        [],
        {},
        RelationName.PARENT_OF,
        {},
        1,
      );

      infraFirstLevelChildren.map(async (node) => {
        //from lvl 1 to lvl 2 which nodes are replicable
        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          {},
          [],
          { canCopied: true, isRoot: true },
          'PARENT_OF',
          { isDeleted: false },
          '',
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
          await this.neo4jService.addRelations(createdNodes.identity.low, targetRealmNode[0].get('n').identity.low);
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
            { realm },
            [],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                {},
                [],
                { key },
              );
            });
          }
        });
      });

     //await this.kafkaService.producerSendMessage('createFacility', JSON.stringify(organizationNode.properties));

      return organizationNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async additionalNodes(header) {
    try {
      const { realm } = header;
      
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });
      const typesTr = await this.neo4jService.findByLabelAndFilters(
        ['FacilityTypes_tr'],
        { isDeleted: false, realm },
        [],
      );

      const typesEn = await this.neo4jService.findByLabelAndFilters(
        ['FacilityTypes_en'],
        { isDeleted: false, realm },
        [],
      );
      /////
      const spaceTr = await this.neo4jService.findChildrensByIdAndFilters(
        typesTr[0]?.get('n').identity.low,
        typesTr[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Space' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const spaceEn = await this.neo4jService.findChildrensByIdAndFilters(
        typesEn[0]?.get('n').identity.low,
        typesEn[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Space' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );



      //infrada var  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      const facilityTypesNode5property19 = await this.neo4jService.createNode(
        //for wintegration / facilityStructure
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'canRented',
          type: 'boolean',
          dataType: 'boolean',
          defaultValue: true,
          rules: ['not null'],
          options: [],
          placeHolder: 'canRented',
          index: 20,
        },
        ['FacilityTypeProperty'],
      );

      const facilityTypesNode5property20 = await this.neo4jService.createNode(
        //for wintegration / facilityStructure
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'tenant Name',
          type: 'text',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: [],
          placeHolder: 'tenantName',
          index: 21,
        },
        ['FacilityTypeProperty'],
      );


      const facilityTypesNode5property21 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'measurmentBrut',
          type: 'treeselect',
          dataType: 'string',
          defaultValue: '',
          rules: [],
          options: [],
          placeHolder: 'Measurment Unit Brut',
          index: 25,
        },
        ['FacilityTypeProperty'],
      );
      const facilityTypesNode5property22 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'measurmentNet',
          type: 'treeselect',
          dataType: 'string',
          defaultValue: '',
          rules: [],
          options: [],
          placeHolder: 'Measurment Unit Net',
          index: 26,
        },
        ['FacilityTypeProperty'],
      );

      const facilityTypesNode5property23 = await this.neo4jService.createNode(   //for wintegration / facilityStructure
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'blocked',
          type: 'boolean',
          dataType: 'boolean',
          defaultValue: false,
          rules: ['not null'],
          options: [],
          placeHolder: 'blocked',
          index: 27,
        },
        ['FacilityTypeProperty'],
      );


      await this.neo4jService.addRelations(facilityTypesNode5property21.identity.low, spaceTr[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property22.identity.low, spaceTr[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property23.identity.low, spaceTr[0].get('children').identity.low);

      await this.neo4jService.addRelations(facilityTypesNode5property21.identity.low, spaceEn[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property22.identity.low, spaceEn[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property23.identity.low, spaceEn[0].get('children').identity.low);

      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      await this.neo4jService.addRelations(
        facilityTypesNode5property19.identity.low,
        spaceTr[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNode5property20.identity.low,
        spaceTr[0].get('children').identity.low,
      );

      await this.neo4jService.addRelations(
        facilityTypesNode5property19.identity.low,
        spaceEn[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNode5property20.identity.low,
        spaceEn[0].get('children').identity.low,
      );

      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      //

      // infrada yok

      const buildingTr = await this.neo4jService.findChildrensByIdAndFilters(
        typesTr[0]?.get('n').identity.low,
        typesTr[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Building' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const buildingEn = await this.neo4jService.findChildrensByIdAndFilters(
        typesEn[0]?.get('n').identity.low,
        typesEn[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Building' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const blockTr = await this.neo4jService.findChildrensByIdAndFilters(
        typesTr[0]?.get('n').identity.low,
        typesTr[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Block' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const blockEn = await this.neo4jService.findChildrensByIdAndFilters(
        typesEn[0]?.get('n').identity.low,
        typesEn[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Block' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const floorTr = await this.neo4jService.findChildrensByIdAndFilters(
        typesTr[0]?.get('n').identity.low,
        typesTr[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Floor' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const floorEn = await this.neo4jService.findChildrensByIdAndFilters(
        typesEn[0]?.get('n').identity.low,
        typesEn[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Floor' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const facilityTypesNodePropertyBuildingCode = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'code',
          type: 'text',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: [],
          placeHolder: 'code',
          index: 66,
        },
        ['FacilityTypeProperty'],
      );
      const facilityTypesNodePropertyBlockCode = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'code',
          type: 'text',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: [],
          placeHolder: 'code',
          index: 66,
        },
        ['FacilityTypeProperty'],
      );
      const facilityTypesNodePropertyFloorCode = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'code',
          type: 'text',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: [],
          placeHolder: 'code',
          index: 66,
        },
        ['FacilityTypeProperty'],
      );

      await this.neo4jService.addRelations(
        facilityTypesNodePropertyBuildingCode.identity.low,
        buildingTr[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNodePropertyBlockCode.identity.low,
        blockTr[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNodePropertyFloorCode.identity.low,
        floorTr[0].get('children').identity.low,
      );

      await this.neo4jService.addRelations(
        facilityTypesNodePropertyBuildingCode.identity.low,
        buildingEn[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNodePropertyBlockCode.identity.low,
        blockEn[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNodePropertyFloorCode.identity.low,
        floorEn[0].get('children').identity.low,
      );

      const facilityTypesNode1propertyBlockStatus = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'status',
          type: 'dropdown',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: ['in use', 'out of use', 'sold', ''],
          placeHolder: 'Status',
          index: 98,
        },
        ['FacilityTypeProperty'],
      );

      const facilityTypesNode1propertyFloorStatus = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'status',
          type: 'dropdown',
          dataType: 'string',
          defaultValue: '',
          rules: ['not null'],
          options: ['in use', 'out of use', 'sold', ''],
          placeHolder: 'Status',
          index: 99,
        },
        ['FacilityTypeProperty'],
      );

      await this.neo4jService.addRelations(
        facilityTypesNode1propertyBlockStatus.identity.low,
        blockTr[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNode1propertyFloorStatus.identity.low,
        floorTr[0].get('children').identity.low,
      );

      await this.neo4jService.addRelations(
        facilityTypesNode1propertyBlockStatus.identity.low,
        blockEn[0].get('children').identity.low,
      );
      await this.neo4jService.addRelations(
        facilityTypesNode1propertyFloorStatus.identity.low,
        floorEn[0].get('children').identity.low,
      );
    } catch (error) {
      throw error;
    }
  }


  async additionalNodesTemp(header) {
    try {

      const { realm } = header;

      const typesTr = await this.neo4jService.findByLabelAndFilters(
        ['FacilityTypes_tr'],
        { isDeleted: false, realm },
        []
      );

      const typesEn = await this.neo4jService.findByLabelAndFilters(
        ['FacilityTypes_en'],
        { isDeleted: false, realm },
        []
      )
      /////
      const spaceTr = await this.neo4jService.findChildrensByIdAndFilters(
        typesTr[0]?.get('n').identity.low,
        typesTr[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Space' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1

      )
      const spaceEn = await this.neo4jService.findChildrensByIdAndFilters(
        typesEn[0]?.get('n').identity.low,
        typesEn[0]?.get('n').labels,
        { isDeleted: false },
        ['FacilityType'],
        { isDeleted: false, nodeType: 'Space' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1

      )

      //infrada var  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


      const facilityTypesNode5property21 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'measurementBrut',
          type: 'treeselect',
          dataType: 'string',
          defaultValue: '',
          rules: [],
          options: [],
          placeHolder: 'Measurment Unit Brut',
          index: 25,
        },
        ['FacilityTypeProperty'],
      );
      const facilityTypesNode5property22 = await this.neo4jService.createNode(
        {
          canDelete: true,
          canDisplay: true,
          isDeleted: false,
          isActive: true,
          label: 'measurementNet',
          type: 'treeselect',
          dataType: 'string',
          defaultValue: '',
          rules: [],
          options: [],
          placeHolder: 'Measurment Unit Net',
          index: 26,
        },
        ['FacilityTypeProperty'],
      );
      // const facilityTypesNode5property23 = await this.neo4jService.createNode(   //for wintegration / facilityStructure
      //   {
      //     canDelete: true,
      //     canDisplay: true,
      //     isDeleted: false,
      //     isActive: true,
      //     label: 'blocked',
      //     type: 'boolean',
      //     dataType: 'boolean',
      //     defaultValue: false,
      //     rules: ['not null'],
      //     options: [],
      //     placeHolder: 'blocked',
      //     index: 27,
      //   },
      //   ['FacilityTypeProperty'],
      // );
      await this.neo4jService.addRelations(facilityTypesNode5property21.identity.low, spaceTr[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property22.identity.low, spaceTr[0].get('children').identity.low);
      // await this.neo4jService.addRelations(facilityTypesNode5property23.identity.low, spaceTr[0].get('children').identity.low);

      await this.neo4jService.addRelations(facilityTypesNode5property21.identity.low, spaceEn[0].get('children').identity.low);
      await this.neo4jService.addRelations(facilityTypesNode5property22.identity.low, spaceEn[0].get('children').identity.low);
      // await this.neo4jService.addRelations(facilityTypesNode5property23.identity.low, spaceEn[0].get('children').identity.low);

    }
    catch (error) {
      throw error;
    }
  }

  // check with this cypher
  // CALL db.indexes() YIELD name, type, state, labelsOrTypes, properties WHERE type = "FULLTEXT" RETURN name, type, state, labelsOrTypes, properties
  async spaceIndexing(header: any) {
    try {
      const { realm } = header;
      
      // Create fulltext index for space indexing
      // This will create an index on BUILDING, BLOCK, FLOOR, SPACE nodes for name and code fields
      const createIndexCypher = `
        CALL db.index.fulltext.createNodeIndex(
          "spaceIndexing", 
          ["Building", "Block", "Floor", "Space"], 
          ["name", "code"]
        )
      `;
      
      try {
        await this.neo4jService.write(createIndexCypher, {});
        return { 
          success: true, 
          message: "Space indexing fulltext index created successfully",
          indexName: "spaceIndexing",
          labels: ["Building", "Block", "Floor", "Space"],
          properties: ["name", "code"]
        };
      } catch (indexError) {
        // Index might already exist
        if (indexError.message && indexError.message.includes('already exists')) {
          return { 
            success: true, 
            message: "Space indexing fulltext index already exists",
            indexName: "spaceIndexing",
            labels: ["Building", "Block", "Floor", "Space"],
            properties: ["name", "code"]
          };
        }
        throw indexError;
      }
      
    } catch (error) {
      throw new HttpException(
        error?.message || 'An error occurred during space indexing creation', 
        error?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

}
