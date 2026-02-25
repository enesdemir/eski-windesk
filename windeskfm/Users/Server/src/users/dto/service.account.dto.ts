import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, Length } from "class-validator";



export class ServiceAccountDto {
    /**
     * Group name
     */
    @ApiProperty()
    @IsString()
    @Length(1, 50)
    realm: string;
  }


export class Role {
    // attributes?: any;
    // clientRole?: boolean;
    // composite?: boolean;
    // composites?: any;
    // containerId?: string;
    // description?: string;
    @ApiProperty()
    @IsOptional()
    @IsString()
    @Length(1, 50)
     id?: string;
     
    @ApiProperty()
    @IsString()
    @Length(1, 50)
    name?: string;
  
  
  }