import { CreateInventoryDto } from 'src/inventory/dto/create-inventory.dto';
import { RollBackUsedOfSpareDto, UpdateUserInventoryMaterialDto } from 'src/inventory/dto/update-inventory.dto';

export interface InventoryInterface {
  findOne(id: number);
  getUserInventory(id: string);
  create(createInventoryInput: CreateInventoryDto);
  updateUserInventoryMaterials(updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto, headers);
  getUserInventorySpare(userId: string, spareId: string, realm: string, control?: boolean);
  addUpdateUsedSpareOfRelation(UpdateUserInventoryReservedUsedMaterialDto1);
  rollBackUsedOfSpare(rollBackUsedOfSpareDto: RollBackUsedOfSpareDto,realm);

  getInventorySpares(inventoryId: number, header);
  getSpareType(spareId: number, header); 
  getMeasurmentUnit( typeId: number,  header );
  getMeasurmentUnitForResource(typeId: number, header) ;

  updateUserInventoryMaterialsForResource(updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto, headers);
  getUserInventoryResource(userId: string, resourceId: string, realm: string, control?: boolean);
  getInventoryResources(inventoryId: number, header);
  addUpdateUsedResourceOfRelation(updateUserInventoryReservedUsedMaterialDto1)
  getUserInventoryForResource(userId: string);
  getResourceType(resourceId, header)
}
