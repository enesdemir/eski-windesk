import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { PaginationParams, SearchPaginationParams, SearchPaginationParamsDto } from 'src/common/dto/pagination.query';
import { WareHouseInterface } from 'src/common/interface/modules.with.pagination.interface';
import { CreateWareHouseDto } from '../dto/create-warehouse.dto';
import { FacilityPropsDto } from '../dto/create.relation.dto';
import { CheckMaterialExistenceDto, WareHouseGetByLabelDto, WareHouseGetDto } from '../dto/get-multiple-warehouse.dto';
import {
  RollBackDeliveredOfResourceDto,
  UpdateWareHouseDto,
  UpdateWareHouseMaterialDto,
  UpdateWareHouseReservedDeliveredMaterialDto,
  UpdateWareHouseReservedDeliveredMaterialDto1,
  UpdateWareHouseReservedDeliveredMaterialDto1ForResource,
} from '../dto/update-warehouse.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelatedNodesData } from '../types/warehouse.respository';
import { UpdateWareHouseInput } from 'src/graphql/gql-types';
import { HAS_CHILDREN_ERROR } from 'src/common/const/custom.error.object';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';

@Injectable()
export class WareHouseService {
  constructor(
    @Inject(RepositoryEnums.WAREHOUSE)
    private readonly wareHouseRepository: WareHouseInterface<any>,
  ) {}

  async findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return await this.wareHouseRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return await this.wareHouseRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async findOneNodeById(id: string, header) {
    return await this.wareHouseRepository.findOneNodeById(id, header);
  }

  async findAllWareHouses(header) {
    return await this.wareHouseRepository.findAllWareHouses(header);
  }

  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    return await this.wareHouseRepository.findOneByRealm(header, neo4jQuery);
  }

  async multiFindWithSearchStringByColumn(header, searchPaginationParamsDto: SearchPaginationParamsDto) {
    return await this.wareHouseRepository.multiFindWithSearchStringByColumn(header, searchPaginationParamsDto);
  }

  async create(createWareHouseDto: CreateWareHouseDto, header) {
    return await this.wareHouseRepository.create(createWareHouseDto, header);
  }

  async update(id: string, updateWareHouseDto: UpdateWareHouseDto, header) {
    return await this.wareHouseRepository.update(id, updateWareHouseDto, header);
  }

  async addWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header) {
    return await this.wareHouseRepository.addWareHouseLocation(id, facilityProps, header);
  }

  async updateWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header) {
    return await this.wareHouseRepository.updateWareHouseLocation(id, facilityProps, header);
  }

  async getWareHousesByUserReferenceId(referenceId: string, neo4jQuery: PaginationParams, header) {
    return await this.wareHouseRepository.getWareHousesByUserReferenceId(referenceId, neo4jQuery, header);
  }

  async multipleGet(data: WareHouseGetDto, header) {
    return await this.wareHouseRepository.multipleGet(data, header);
  }

  async getAllMaterialsOfWareHouse(id: string, header) {
    return await this.wareHouseRepository.getAllMaterialsOfWareHouse(id, header);
  }

  async getAllHistoryOfMaterial(id: string, wareHouseId: string, header) {
    return await this.wareHouseRepository.getAllHistoryOfMaterial(id, wareHouseId, header);
  }

  async getAllMaterialsOfWareHouseByLabel(data: WareHouseGetByLabelDto, neo4jQuery: PaginationParams, header) {
    return await this.wareHouseRepository.getAllMaterialsOfWareHouseByLabel(data, neo4jQuery, header);
  }

  async getAllMaterialsOfWareHouseWithPagination(id: string, neo4jQuery: PaginationParams, header) {
    return await this.wareHouseRepository.getAllMaterialsOfWareHouseWithPagination(id, neo4jQuery, header);
  }

  async getAllMaterialsOfWareHouseWithPaginationTotalCount(id: string, header) {
    return await this.wareHouseRepository.getAllMaterialsOfWareHouseWithPaginationTotalCount(id, header);
  }

  async findMaterialsWithSearchStringTotalCount(header, wareHouseId: string, searchString: string) {
    return await this.wareHouseRepository.findMaterialsWithSearchStringTotalCount(header, wareHouseId, searchString);
  }

  async findMaterialsWithSearchString(header, wareHouseId: string, neo4jQuery: PaginationParams, searchString) {
    return await this.wareHouseRepository.findMaterialsWithSearchString(header, wareHouseId, neo4jQuery, searchString);
  }

  async getAllWareHousesOfRealm(header) {
    return await this.wareHouseRepository.getAllWareHouseNodesByRealm(header);
  }

  async gqlCreate(createWareHouseInput: any, header) {
    return await this.wareHouseRepository.gqlCreate(createWareHouseInput, header);
  }

  async gqlUpdate(updateWareHouseInput: UpdateWareHouseInput, header) {
    return await this.wareHouseRepository.gqlUpdate(updateWareHouseInput, header);
  }

  async delete(id: string, header) {
    const warehouseMaterials = await this.getAllMaterialsOfWareHouse(id, header);
    if (warehouseMaterials.some((material) => material.properties.amount > 0)) {
      HAS_CHILDREN_ERROR();
    }
    await this.wareHouseRepository.delete({ id, labels: [Neo4jLabelEnum.WAREHOUSE] }, header);
    return {
      status: HttpStatus.OK,
      Message: '',
    };
  }

  async updateWareHouseMaterial(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header) {
    return await this.wareHouseRepository.updateWareHouseMaterial(updateWareHouseMaterialDto, header);
  }

  async updateWareHouseMaterialForResource(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header) {
    return await this.wareHouseRepository.updateWareHouseMaterialForResource(updateWareHouseMaterialDto, header);
  }

  async checkMaterialExistenceInWareHouse(checkMaterialExistenceDto: CheckMaterialExistenceDto[], header) {
    try {
      const queriedWareHouseMaterials: {
        [wareHouseId: string]: RelatedNodesData[];
      } = {};

      const result = Object.assign([], checkMaterialExistenceDto);
      // query materials of warehouses
      await Promise.all(
        checkMaterialExistenceDto.map(async (itemToBeChecked) => {
          // to avoid duplicate queries in database
          const alreadyCheckedWareHoueseIds = [];
          if (!alreadyCheckedWareHoueseIds.includes(itemToBeChecked.wareHouseId)) {
            const wareHouseMaterialsNodesAndRelations = await this.wareHouseRepository.getRelatedNodes({
              sourceNodeId: itemToBeChecked.wareHouseId,
              sourceNodeLabels: [Neo4jLabelEnum.WAREHOUSE],
              targetNodeLabels: itemToBeChecked.materialLabels as unknown as Neo4jLabelEnum[],
              relationLabel: RelationName.STORED_IN,
              isReverseQuery: false,
              isSourceNodeIdAReference: false,
            });

            queriedWareHouseMaterials[itemToBeChecked.wareHouseId] = wareHouseMaterialsNodesAndRelations;
          }
        }),
      );

      //decorate the amount of each material getting it from the relation properties
      checkMaterialExistenceDto.map(async (itemToBeChecked, index) => {
        const materialNodeInWareHouse = queriedWareHouseMaterials[itemToBeChecked.wareHouseId].find(
          (material) => material.nodes.properties.referenceId == itemToBeChecked.materialId,
        );

        if (!materialNodeInWareHouse) {
          result[index]['status'] = false;
        }

        const storedInRelation = materialNodeInWareHouse.relationships.find(
          (rel) => rel.type == RelationName.STORED_IN,
        );
        const storedInRelationProps = storedInRelation['properties'];
        let availableAmount;
        if (
          itemToBeChecked.firstControl != undefined &&
          itemToBeChecked.firstControl != null &&
          itemToBeChecked.firstControl == true
        ) {
          availableAmount = (storedInRelationProps.amount ?? 0.0) - (storedInRelationProps.reserved ?? 0.0);
        } else if (
          itemToBeChecked.firstControl != undefined &&
          itemToBeChecked.firstControl != null &&
          itemToBeChecked.firstControl == false
        ) {
          availableAmount = storedInRelationProps.reserved ?? 0.0;
        } else {
          throw new HttpException('control türü bulunamadı', HttpStatus.BAD_REQUEST);
        }
        //const availableAmount = ~~Number(storedInRelationProps.amount) - (~~Number(storedInRelationProps.reserved) || 0); //amount - reseved yaptım atamer iptal
        //availableAmount = ~~Number(storedInRelationProps.amount);   //tekrar eski duruma çektim  atamer 18-11-23   iptal

        result[index]['status'] = availableAmount >= parseFloat(itemToBeChecked.materialAmount.toString() ?? '0.0');
        result[index]['availableAmount'] = availableAmount ?? 0.0;
      });

      return result;
    } catch (error) {
      return error;
    }
  }

  async checkMaterialExistenceInWareHouseForResource(checkMaterialExistenceDto: CheckMaterialExistenceDto[], header) {
    try {
      const queriedWareHouseMaterials: {
        [wareHouseId: string]: RelatedNodesData[];
      } = {};

      const result = Object.assign([], checkMaterialExistenceDto);
      // query materials of warehouses
      await Promise.all(
        checkMaterialExistenceDto.map(async (itemToBeChecked) => {
          // to avoid duplicate queries in database
          const alreadyCheckedWareHoueseIds = [];
          if (!alreadyCheckedWareHoueseIds.includes(itemToBeChecked.wareHouseId)) {
            const wareHouseMaterialsNodesAndRelations = await this.wareHouseRepository.getRelatedNodes({
              sourceNodeId: itemToBeChecked.wareHouseId,
              sourceNodeLabels: [Neo4jLabelEnum.WAREHOUSE],
              targetNodeLabels: itemToBeChecked.materialLabels as unknown as Neo4jLabelEnum[],
              relationLabel: RelationName.STORED_IN,
              isReverseQuery: false,
              isSourceNodeIdAReference: false,
            });

            queriedWareHouseMaterials[itemToBeChecked.wareHouseId] = wareHouseMaterialsNodesAndRelations;
          }
        }),
      );

      //decorate the amount of each material getting it from the relation properties
      checkMaterialExistenceDto.map(async (itemToBeChecked, index) => {
        const materialNodeInWareHouse = queriedWareHouseMaterials[itemToBeChecked.wareHouseId].find(
          (material) => material.nodes.properties.referenceId == itemToBeChecked.materialId,
        );

        if (!materialNodeInWareHouse) {
          result[index]['status'] = false;
        }

        const storedInRelation = materialNodeInWareHouse.relationships.find(
          (rel) => rel.type == RelationName.STORED_IN,
        );
        const storedInRelationProps = storedInRelation['properties'];
        let availableAmount;
        if (
          itemToBeChecked.firstControl != undefined &&
          itemToBeChecked.firstControl != null &&
          itemToBeChecked.firstControl == true
        ) {
          availableAmount = (storedInRelationProps.amount ?? 0.0) - (storedInRelationProps.reserved ?? 0.0);
        } else if (
          itemToBeChecked.firstControl != undefined &&
          itemToBeChecked.firstControl != null &&
          itemToBeChecked.firstControl == false
        ) {
          availableAmount = storedInRelationProps.reserved ?? 0.0;
        } else {
          throw new HttpException('control türü bulunamadı', HttpStatus.BAD_REQUEST);
        }
        //const availableAmount = ~~Number(storedInRelationProps.amount) - (~~Number(storedInRelationProps.reserved) || 0); //amount - reseved yaptım atamer iptal
        //availableAmount = ~~Number(storedInRelationProps.amount);   //tekrar eski duruma çektim  atamer 18-11-23   iptal

        result[index]['status'] = availableAmount >= parseFloat(itemToBeChecked.materialAmount.toString() ?? '0.0');
        result[index]['availableAmount'] = availableAmount ?? 0.0;
      });

      return result;
    } catch (error) {
      return error;
    }
  }

  async getMaterialInAllWareHouses({ materialLabels, materialId }) {
    const wareHouseMaterialsNodesAndRelations = await this.wareHouseRepository.getRelatedNodes({
      sourceNodeId: materialId,
      sourceNodeLabels: [Neo4jLabelEnum.SPARE, ...materialLabels],
      targetNodeLabels: [Neo4jLabelEnum.WAREHOUSE],
      relationLabel: RelationName.STORED_IN,
      isReverseQuery: true,
      isSourceNodeIdAReference: true,
    });

    console.log(materialId);
    return wareHouseMaterialsNodesAndRelations.map((wareHouseNodeAndRelation) => {
      const { relationships, nodes } = wareHouseNodeAndRelation;
      const storedInRelation = relationships.find((rel) => rel.type === RelationName.STORED_IN);

      return {
        ...nodes,
        relationships: [
          {
            type: storedInRelation.type,
            ...storedInRelation.properties,
          },
        ],
      };
    });
  }

  async getWareHousesBySpareReferenceId(referenceId: string, header) {
    return await this.wareHouseRepository.getWareHousesBySpareReferenceId(referenceId, header);
  }
  async getWareHousesByResourceReferenceId(referenceId: string, header) {
    return await this.wareHouseRepository.getWareHousesByResourceReferenceId(referenceId, header);
  }

  ///////////////////////////////////////////////////////////////////
  async updateDeliveredReservedMaterialWareHouse(
    updateWareHouseReservedDeliveredMaterialDto: UpdateWareHouseReservedDeliveredMaterialDto,
    header,
  ) {
    try {
      let operationArray = [];
      const { authorization, language, realm } = header;

      let operationName = 'reserved';
      if (updateWareHouseReservedDeliveredMaterialDto.delivered) {
        operationArray = updateWareHouseReservedDeliveredMaterialDto.delivered;
        operationName = 'delivered';
      } else if (updateWareHouseReservedDeliveredMaterialDto.reserved) {
        operationArray = updateWareHouseReservedDeliveredMaterialDto.reserved;
        operationName = 'reserved';
      } else {
        throw new HttpException({ message: 'Operation type not found' }, HttpStatus.BAD_REQUEST);
      }
      for (let i = 0; i < operationArray.length; i++) {
        let spareVirtualNode = await this.wareHouseRepository.getWareHouseSpare(
          operationArray[i].wareHouseId,
          operationArray[i].id,
          realm,
        );
        if (spareVirtualNode?.length == 0) {
          const updateWareHouseMaterialDto = new UpdateWareHouseMaterialDto();
          updateWareHouseMaterialDto.wareHouseType = 'wareHouse';
          updateWareHouseMaterialDto.wareHouseId = 'test'; // kalkacak
          updateWareHouseMaterialDto.taskId = updateWareHouseReservedDeliveredMaterialDto.taskId;
          updateWareHouseMaterialDto.add.push({
            id: operationArray[i].id,
            amount: 0.0,
            wareHouseId: operationArray[i].wareHouseId,
          });
          await this.wareHouseRepository.updateWareHouseMaterial(updateWareHouseMaterialDto, header);
          spareVirtualNode = await this.wareHouseRepository.getWareHouseSpare(
            operationArray[i].wareHouseId,
            operationArray[i].id,
            realm,
          );
        }
        const updateWareHouseReservedDeliveredMaterialDto1 = new UpdateWareHouseReservedDeliveredMaterialDto1();
        updateWareHouseReservedDeliveredMaterialDto1.userId = updateWareHouseReservedDeliveredMaterialDto.userId;
        updateWareHouseReservedDeliveredMaterialDto1.wareHouseId = operationArray[i].wareHouseId;
        updateWareHouseReservedDeliveredMaterialDto1.spareId = operationArray[i].id;
        updateWareHouseReservedDeliveredMaterialDto1.amount = parseFloat(operationArray[i].amount.toString() ?? '0.0');
        updateWareHouseReservedDeliveredMaterialDto1.operationType = operationName;
        (updateWareHouseReservedDeliveredMaterialDto1.taskId = updateWareHouseReservedDeliveredMaterialDto.taskId),
          (updateWareHouseReservedDeliveredMaterialDto1.realm = realm);

        await this.wareHouseRepository.addUpdateDeliveredSpareOfRelation(updateWareHouseReservedDeliveredMaterialDto1);
      }
    } catch (error) {
      return error;
    }
  }

  async updateDeliveredReservedMaterialWareHouseForResource(
    updateWareHouseReservedDeliveredMaterialDto: UpdateWareHouseReservedDeliveredMaterialDto,
    header,
  ) {
    try {
      let operationArray = [];
      const { authorization, language, realm } = header;

      let operationName = 'reserved';
      if (updateWareHouseReservedDeliveredMaterialDto.delivered) {
        operationArray = updateWareHouseReservedDeliveredMaterialDto.delivered;
        operationName = 'delivered';
      } else if (updateWareHouseReservedDeliveredMaterialDto.reserved) {
        operationArray = updateWareHouseReservedDeliveredMaterialDto.reserved;
        operationName = 'reserved';
      } else {
        throw new HttpException({ message: 'Operation type not found' }, HttpStatus.BAD_REQUEST);
      }
      for (let i = 0; i < operationArray.length; i++) {
        let spareVirtualNode = await this.wareHouseRepository.getWareHouseResource(
          operationArray[i].wareHouseId,
          operationArray[i].id,
          realm,
        );
        if (spareVirtualNode?.length == 0) {
          const updateWareHouseMaterialDto = new UpdateWareHouseMaterialDto();
          updateWareHouseMaterialDto.wareHouseType = 'wareHouse';
          updateWareHouseMaterialDto.wareHouseId = 'test'; // kalkacak
          updateWareHouseMaterialDto.taskId = updateWareHouseReservedDeliveredMaterialDto.taskId;
          updateWareHouseMaterialDto.add.push({
            id: operationArray[i].id,
            amount: 0.0,
            wareHouseId: operationArray[i].wareHouseId,
          });
          await this.wareHouseRepository.updateWareHouseMaterial(updateWareHouseMaterialDto, header);
          spareVirtualNode = await this.wareHouseRepository.getWareHouseResource(
            operationArray[i].wareHouseId,
            operationArray[i].id,
            realm,
          );
        }
        const updateWareHouseReservedDeliveredMaterialDto1 =
          new UpdateWareHouseReservedDeliveredMaterialDto1ForResource();
        updateWareHouseReservedDeliveredMaterialDto1.userId = updateWareHouseReservedDeliveredMaterialDto.userId;
        updateWareHouseReservedDeliveredMaterialDto1.wareHouseId = operationArray[i].wareHouseId;
        updateWareHouseReservedDeliveredMaterialDto1.resourceId = operationArray[i].id;
        updateWareHouseReservedDeliveredMaterialDto1.amount = parseFloat(operationArray[i].amount.toString() ?? '0.0');
        updateWareHouseReservedDeliveredMaterialDto1.operationType = operationName;
        (updateWareHouseReservedDeliveredMaterialDto1.taskId = updateWareHouseReservedDeliveredMaterialDto.taskId),
          (updateWareHouseReservedDeliveredMaterialDto1.realm = realm);

        await this.wareHouseRepository.addUpdateDeliveredResourceOfRelation(
          updateWareHouseReservedDeliveredMaterialDto1,
        );
      }
    } catch (error) {
      return error;
    }
  }

  async rollBackDeliveredOfSpare(rollBackDeliveredOfSpareDto, header) {
    const { realm } = header;
    return await this.wareHouseRepository.rollBackDeliveredOfSpare(rollBackDeliveredOfSpareDto, realm);
  }

  async rollBackDeliveredOfResource(rollBackDeliveredOfResourceDto: RollBackDeliveredOfResourceDto, header) {
    const { realm } = header;
    return await this.wareHouseRepository.rollBackDeliveredOfResource(rollBackDeliveredOfResourceDto, realm);
  }

  async getWarehouseLocation(wareHouseId, headers) {
    return await this.wareHouseRepository.getWareHouseLocation(wareHouseId, headers);
  }

  async getMaterialInAllWareHousesForResource({ materialLabels, materialId }) {
    const wareHouseMaterialsNodesAndRelations = await this.wareHouseRepository.getRelatedNodes({
      sourceNodeId: materialId,
      sourceNodeLabels: [Neo4jLabelEnum.RESOURCE, ...materialLabels],
      targetNodeLabels: [Neo4jLabelEnum.WAREHOUSE],
      relationLabel: RelationName.STORED_IN,
      isReverseQuery: true,
      isSourceNodeIdAReference: true,
    });

    console.log(materialId);
    return wareHouseMaterialsNodesAndRelations.map((wareHouseNodeAndRelation) => {
      const { relationships, nodes } = wareHouseNodeAndRelation;
      const storedInRelation = relationships.find((rel) => rel.type === RelationName.STORED_IN);

      return {
        ...nodes,
        relationships: [
          {
            type: storedInRelation.type,
            ...storedInRelation.properties,
          },
        ],
      };
    });
  }

  async cancelSparesOrResoucesReservedInWarehousesBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    return await this.wareHouseRepository.cancelSparesOrResoucesReservedInWarehousesBasedOnATask(dto, headers);
  }
}
