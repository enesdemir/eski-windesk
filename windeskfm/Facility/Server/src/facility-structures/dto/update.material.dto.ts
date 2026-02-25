import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional } from "class-validator";

export class UpdateStructureMaterialDto {
    @ApiProperty()
    @IsNotEmpty()
    wareHouseType: string; // wareHouse
  
    @ApiProperty()
    @IsNotEmpty()
    wareHouseId: string; //structure id
  
    @ApiProperty()
    @IsNotEmpty()
    wareHouseLabel?: string; // /structure label
  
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