import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
//import moment from 'moment';
const moment = require('moment');
import { CreateWareHouseDto } from './create-warehouse.dto';

export class UpdateWareHouseDto extends CreateWareHouseDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  isActive: boolean;

  @ApiProperty()
  @IsNotEmpty()
  updatedAt = moment().toISOString(true);
}

export class UpdateWareHouseMaterialDto {
  @ApiProperty()
  @IsNotEmpty()
  wareHouseType: string; // user, other  or any type

  @ApiProperty()
  @IsNotEmpty()
  wareHouseId: string; // for user warehouse -> user id,  for other warehouse ware house id

  @ApiProperty()
  @IsNotEmpty()
  wareHouseLabel?: string; // WareHouse or Space, etc

  @ApiProperty()
  @IsNotEmpty()
  taskId: string; // task that caused  add/deduct from user or warehouse

  @ApiProperty()
  @IsOptional()
  add?: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]

  @ApiProperty()
  @IsOptional()
  deducted?: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]
}

export class UpdateWareHouseReservedDeliveredMaterialDto {
 
  @ApiProperty()
  @IsNotEmpty()
  userId: string; //  -> user id

  @ApiProperty()
  @IsNotEmpty()
  taskId: string; // task that caused  reserved/used from user

  @ApiProperty()
  @IsOptional()
  reserved: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]

  @ApiProperty()
  @IsOptional()
  delivered: any[]; // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]
}


export class UpdateWareHouseReservedDeliveredMaterialDto1 {

  @ApiProperty()
  @IsNotEmpty()
  userId: string; 

  @ApiProperty()
  @IsNotEmpty()
  wareHouseId: string; 

  @ApiProperty()
  @IsNotEmpty()
  spareId: string; 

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


export class UpdateWareHouseReservedDeliveredMaterialDto1ForResource {

  @ApiProperty()
  @IsNotEmpty()
  userId: string; 

  @ApiProperty()
  @IsNotEmpty()
  wareHouseId: string; 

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

export class RollBackDeliveredOfSpareDto {
  @ApiProperty()
  @IsNotEmpty()
  wareHouseId: string; 

  @ApiProperty()
  @IsNotEmpty()
  spareId: string; 

  @ApiProperty()
  @IsNotEmpty()
  taskId: string; 


}

export class RollBackDeliveredOfResourceDto {
  @ApiProperty()
  @IsNotEmpty()
  wareHouseId: string; 

  @ApiProperty()
  @IsNotEmpty()
  resourceId: string; 

  @ApiProperty()
  @IsNotEmpty()
  taskId: string; 


}