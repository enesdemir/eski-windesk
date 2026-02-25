import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { InventoryInterface } from 'src/common/interface/inventory.interface';
import {
  UpdateUserInventoryMaterialDto,
  UpdateUserInventoryReservedUsedMaterialDto,
  UpdateUserInventoryReservedUsedMaterialDto1,
} from '../dto/update-inventory.dto';
import { CheckMaterialExistenceDto, CheckMaterialExistenceForCertainFallOutDto } from '../dto/get-multiple-warehouse.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

@Injectable()
export class InventoryService {
  constructor(
    @Inject(RepositoryEnums.INVENTORY)
    private readonly inventoryRepository: InventoryInterface,
  ) {}


  async create(createInventoryInput: CreateInventoryDto) {
    return await this.inventoryRepository.create(createInventoryInput);
  }


  async getUserInventory(headers) {
    let user = headers.user;
    if (typeof headers.user === 'string') user = JSON.parse(headers.user);
    return await this.inventoryRepository.getUserInventory(user['id']);
  }
  async getUserInventoryForResource(headers) {
    let user = headers.user;
    if (typeof headers.user === 'string') user = JSON.parse(headers.user);
    return await this.inventoryRepository.getUserInventoryForResource(user['id']);
  }



  async getInventorySpares(inventoryId: number, headers) {
    return await this.inventoryRepository.getInventorySpares(inventoryId, headers);
  }

  async getInventoryResources(inventoryId: number, headers) {
    return await this.inventoryRepository.getInventoryResources(inventoryId, headers);
  }

  async getTypeOfSpareType(spareId: number, headers) {
    return await this.inventoryRepository.getSpareType(spareId, headers);
  }


  async updateUserInventoryMaterials(updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto, headers) {
    return await this.inventoryRepository.updateUserInventoryMaterials(updateUserInventoryMaterialDto, headers);
  }
  async updateUserInventoryMaterialsForResource(updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto, headers) {
    return await this.inventoryRepository.updateUserInventoryMaterialsForResource(updateUserInventoryMaterialDto, headers);
  }

  async checkMaterialExistenceInWareHouse(checkMaterialExistenceDto: CheckMaterialExistenceDto[], header) {
    try {
      const { authorization, language, realm } = header;
      const sparesStatus = [];

      for (let i = 0; i < checkMaterialExistenceDto.length; i++) {
        const userMaterial = await this.inventoryRepository.getUserInventorySpare(
          checkMaterialExistenceDto[i].wareHouseId,
          checkMaterialExistenceDto[i].materialId,
          realm,
          checkMaterialExistenceDto[i].firstControl
        );
       
        if (
      
          userMaterial?.length > 0 &&
          +userMaterial[0].get('relation_children')[0].properties.amount  >= +checkMaterialExistenceDto[i].materialAmount
        ) {
          sparesStatus.push({
            materialId: checkMaterialExistenceDto[i].materialId,
            wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
            materialAmount: userMaterial[0].get('relation_children')[0].properties.amount,
            materialStatu: true,
          });
        } else {
          let amount = 0;
          if (userMaterial?.length > 0 && userMaterial[0].get('relation_children')[0].properties.amount) {
            amount = userMaterial[0].get('relation_children')[0].properties.amount;
          }

          sparesStatus.push({
            materialId: checkMaterialExistenceDto[i].materialId,
            wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
            materialAmount: amount,
            materialStatu: false,
          });
        }
      }
      return sparesStatus;
    } catch (error) {
      return error;
    }
  }

  async checkMaterialExistenceInWareHouseForResource(checkMaterialExistenceDto: CheckMaterialExistenceDto[], header) {
    try {
      const { authorization, language, realm } = header;
      const resourcesStatus = [];

      for (let i = 0; i < checkMaterialExistenceDto.length; i++) {
        const userMaterial = await this.inventoryRepository.getUserInventoryResource(
          checkMaterialExistenceDto[i].wareHouseId,
          checkMaterialExistenceDto[i].materialId,
          realm,
          checkMaterialExistenceDto[i].firstControl
        );
       
        if (
      
          userMaterial?.length > 0 &&
          +userMaterial[0].get('relation_children')[0].properties.amount  >= +checkMaterialExistenceDto[i].materialAmount
        ) {
          resourcesStatus.push({
            materialId: checkMaterialExistenceDto[i].materialId,
            wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
            materialAmount: userMaterial[0].get('relation_children')[0].properties.amount,
            materialStatu: true,
          });
        } else {
          let amount = 0;
          if (userMaterial?.length > 0 && userMaterial[0].get('relation_children')[0].properties.amount) {
            amount = userMaterial[0].get('relation_children')[0].properties.amount;
          }

          resourcesStatus.push({
            materialId: checkMaterialExistenceDto[i].materialId,
            wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
            materialAmount: amount,
            materialStatu: false,
          });
        }
      }
      return resourcesStatus;
    } catch (error) {
      return error;
    }
  }
  


  // async checkMaterialExistenceInWareHouseForCertainFallOut(checkMaterialExistenceForCertainFallOutDto: CheckMaterialExistenceForCertainFallOutDto[], header) {
  //   try {
  //     const { authorization, language, realm } = header;
  //     const sparesStatus = [];

  //     for (let i = 0; i < checkMaterialExistenceForCertainFallOutDto.length; i++) {
  //       const userMaterial = await this.inventoryRepository.getUserInventorySpare(
  //         checkMaterialExistenceForCertainFallOutDto[i].wareHouseId,
  //         checkMaterialExistenceForCertainFallOutDto[i].materialId,
  //         checkMaterialExistenceForCertainFallOutDto[i].taskId,
  //         realm
  //       );
       
  //       if (
      
  //         userMaterial?.length > 0 &&
  //         +userMaterial[0].get('relation_children')[0].properties.amount  >= +checkMaterialExistenceDto[i].materialAmount
  //       ) {
  //         sparesStatus.push({
  //           materialId: checkMaterialExistenceDto[i].materialId,
  //           wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
  //           materialAmount: userMaterial[0].get('relation_children')[0].properties.amount,
  //           materialStatu: true,
  //         });
  //       } else {
  //         let amount = 0;
  //         if (userMaterial?.length > 0 && userMaterial[0].get('relation_children')[0].properties.amount) {
  //           amount = userMaterial[0].get('relation_children')[0].properties.amount;
  //         }

  //         sparesStatus.push({
  //           materialId: checkMaterialExistenceDto[i].materialId,
  //           wareHouseId: checkMaterialExistenceDto[i].wareHouseId,
  //           materialAmount: amount,
  //           materialStatu: false,
  //         });
  //       }
  //     }
  //     return sparesStatus;
  //   } catch (error) {
  //     return error;
  //   }
  // }



  async updateUsedReservedMaterialWareHouse(
    updateUserInventoryReservedUsedMaterialDto: UpdateUserInventoryReservedUsedMaterialDto,
    header,
  ) {
    try {
      let operationArray = [];
      const { authorization, language, realm } = header;

      let operationName = 'reserved';
      if (updateUserInventoryReservedUsedMaterialDto.used) {
        operationArray = updateUserInventoryReservedUsedMaterialDto.used;
        operationName = 'used';
      } else if (updateUserInventoryReservedUsedMaterialDto.reserved) {
        operationArray = updateUserInventoryReservedUsedMaterialDto.reserved;
        operationName = 'reserved';
      } else {
        throw new HttpException({ message: 'Operation type not found' }, HttpStatus.BAD_REQUEST);
      }
      for (let i = 0; i < operationArray.length; i++) {
        let spareVirtualNode = await this.inventoryRepository.getUserInventorySpare(
          operationArray[i].wareHouseId,
          operationArray[i].id,
          //operationArray[i].taskId,
          realm
        );
        if (spareVirtualNode?.length == 0) {
          const updateUserInventoryMaterialDto = new UpdateUserInventoryMaterialDto();
          updateUserInventoryMaterialDto.wareHouseType = 'user';
          updateUserInventoryMaterialDto.wareHouseId = 'test'; // kalkacak
          updateUserInventoryMaterialDto.taskId = updateUserInventoryReservedUsedMaterialDto.taskId;
          let add = [];
          add.push({
            id: operationArray[i].id,
            amount: 0,
            wareHouseId: operationArray[i].wareHouseId,
          });
          updateUserInventoryMaterialDto.add = add;
          
          await this.inventoryRepository.updateUserInventoryMaterials(updateUserInventoryMaterialDto, header);
          spareVirtualNode = await this.inventoryRepository.getUserInventorySpare(
            operationArray[i].wareHouseId,
            operationArray[i].id,
            //operationArray[i].taskId,
            realm,
          );
        }
        const updateUserInventoryReservedUsedMaterialDto1 = new UpdateUserInventoryReservedUsedMaterialDto1();
        updateUserInventoryReservedUsedMaterialDto1.userId = operationArray[i].wareHouseId;
        updateUserInventoryReservedUsedMaterialDto1.inventoryId = spareVirtualNode[0].get('children').identity.low;
        updateUserInventoryReservedUsedMaterialDto1.spareId = operationArray[i].id;
        updateUserInventoryReservedUsedMaterialDto1.amount = operationArray[i].amount;
        updateUserInventoryReservedUsedMaterialDto1.operationType = operationName;
        (updateUserInventoryReservedUsedMaterialDto1.taskId = updateUserInventoryReservedUsedMaterialDto.taskId),
          (updateUserInventoryReservedUsedMaterialDto1.realm = realm);

        await this.inventoryRepository.addUpdateUsedSpareOfRelation(updateUserInventoryReservedUsedMaterialDto1);
      }
    } catch (error) {
      return error;
    }
  }

  async updateUsedReservedMaterialWareHouseForResource(
    updateUserInventoryReservedUsedMaterialDto: UpdateUserInventoryReservedUsedMaterialDto,
    header,
  ) {
    try {
      let operationArray = [];
      const { authorization, language, realm } = header;

      let operationName = 'reserved';
      if (updateUserInventoryReservedUsedMaterialDto.used) {
        operationArray = updateUserInventoryReservedUsedMaterialDto.used;
        operationName = 'used';
      } else if (updateUserInventoryReservedUsedMaterialDto.reserved) {
        operationArray = updateUserInventoryReservedUsedMaterialDto.reserved;
        operationName = 'reserved';
      } else {
        throw new HttpException({ message: 'Operation type not found' }, HttpStatus.BAD_REQUEST);
      }
      for (let i = 0; i < operationArray.length; i++) {
        let resourceVirtualNode = await this.inventoryRepository.getUserInventoryResource(
          operationArray[i].wareHouseId,
          operationArray[i].id,
          //operationArray[i].taskId,
          realm
        );
        if (resourceVirtualNode?.length == 0) {
          const updateUserInventoryMaterialDto = new UpdateUserInventoryMaterialDto();
          updateUserInventoryMaterialDto.wareHouseType = 'user';
          updateUserInventoryMaterialDto.wareHouseId = 'test'; // kalkacak
          updateUserInventoryMaterialDto.taskId = updateUserInventoryReservedUsedMaterialDto.taskId;
          let add = [];
          add.push({
            id: operationArray[i].id,
            amount: 0,
            wareHouseId: operationArray[i].wareHouseId,
          });
          updateUserInventoryMaterialDto.add = add;
                                       
          await this.inventoryRepository.updateUserInventoryMaterialsForResource(updateUserInventoryMaterialDto, header);
          resourceVirtualNode = await this.inventoryRepository.getUserInventoryResource(
            operationArray[i].wareHouseId,
            operationArray[i].id,
            //operationArray[i].taskId,
            realm,
          );
        }
        const updateUserInventoryReservedUsedMaterialDto1 = new UpdateUserInventoryReservedUsedMaterialDto1();
        updateUserInventoryReservedUsedMaterialDto1.userId = operationArray[i].wareHouseId;
        updateUserInventoryReservedUsedMaterialDto1.inventoryId = resourceVirtualNode[0].get('children').identity.low;
        updateUserInventoryReservedUsedMaterialDto1.resourceId = operationArray[i].id;
        updateUserInventoryReservedUsedMaterialDto1.amount = operationArray[i].amount;
        updateUserInventoryReservedUsedMaterialDto1.operationType = operationName;
        (updateUserInventoryReservedUsedMaterialDto1.taskId = updateUserInventoryReservedUsedMaterialDto.taskId),
          (updateUserInventoryReservedUsedMaterialDto1.realm = realm);
                                        
                                           //????????
        await this.inventoryRepository.addUpdateUsedResourceOfRelation(updateUserInventoryReservedUsedMaterialDto1);  
      }
    } catch (error) {
      return error;
    }
  }


  async rollBackUsedOfSpare(rollBackUsedOfSpareDto, header) {
    const { realm } = header;
    return await this.inventoryRepository.rollBackUsedOfSpare(rollBackUsedOfSpareDto, realm);
  }


  async getSpareType(spareId, header) {
    return await this.inventoryRepository.getSpareType(spareId, header);
  }
  
  async getResourceType(resourceId, header) {
    return await this.inventoryRepository.getResourceType(resourceId, header);
  }


  async getMeasurmentUnit(typeId,  header)  {
    return await this.inventoryRepository.getMeasurmentUnit(typeId, header);
  }
  async getMeasurmentUnitForResource(typeId,  header)  {
    return await this.inventoryRepository.getMeasurmentUnitForResource (typeId, header);
  }
  
}
