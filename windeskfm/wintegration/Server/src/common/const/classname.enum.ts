import { ApiParam, ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { AscendingEnum } from "./pagination.enum";

/**
 * User class name Enum
 */
export enum ClassNames {
  CL = 'Classification',
  FS = 'FacilityStructure',
  FC = 'Facility'
}

export enum TypeSuperSetEnum {
  RESOURCE = 'Resource',
  SPARE = 'Spare',
  COMPONENT = 'Component',
  ALL ="All"
}

export class TypeSuperSet {

  @ApiPropertyOptional({ enum: TypeSuperSetEnum })
  @IsOptional()
  @IsString()
  superSet: TypeSuperSetEnum;
}