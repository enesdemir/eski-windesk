import { ApiProperty } from '@nestjs/swagger';

export class CancelMaterialReservedDto {
  @ApiProperty()
  wareHouseMaterialIds: {wareHouseId: number , materialId: number, amount: string, materialType: string}[]; 

  @ApiProperty()
  taskId: number;

}
