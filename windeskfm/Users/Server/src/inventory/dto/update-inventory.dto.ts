import { CreateInventoryDto } from './create-inventory.dto';
import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateInventoryDto extends PartialType(CreateInventoryDto) {
  id: number;
}

export class UpdateUserInventoryMaterialDto {
  @ApiProperty()
  @IsNotEmpty()
  wareHouseType: string; // user, other  or any type

  @ApiProperty()
  @IsOptional()
  wareHouseId: string; // for user warehouse -> user id,  for other warehouse ware house id

  @ApiProperty()
  @IsOptional()
  taskId: string; // task that caused  add/deduct from user or warehouse

  @ApiProperty()
  @IsOptional()
  add: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]

  @ApiProperty()
  @IsOptional()
  deducted: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]
}

export class UpdateUserInventoryReservedUsedMaterialDto {
  @ApiProperty()
  @IsNotEmpty()
  wareHouseType: string; // user, other  or any type

  @ApiProperty()
  @IsOptional()
  wareHouseId: string; // for user warehouse -> user id
  @ApiProperty()
  @IsOptional()
  taskId?: string; // task that caused  reserved/used from user

  @ApiProperty()
  @IsOptional()
  reserved: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]

  @ApiProperty()
  @IsOptional()
  used: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]
}

export class UpdateUserInventoryReservedUsedMaterialDto1 {
  @ApiProperty()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  @IsNotEmpty()
  inventoryId: string;

  @ApiProperty()
  @IsNotEmpty()
  spareId: string;

  @ApiProperty()
  @IsNotEmpty()
  resourceId: string;

  @ApiProperty()
  @IsNotEmpty()
  amount: number;

  @ApiProperty()
  @IsNotEmpty()
  operationType: string;

  @ApiProperty()
  @IsNotEmpty()
  taskId: string;

  @ApiProperty()
  @IsNotEmpty()
  realm: string;
}
4;

export class RollBackUsedOfSpareDto {
  @ApiProperty()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  @IsNotEmpty()
  spareId: string;

  @ApiProperty()
  @IsNotEmpty()
  taskId: string;
}
