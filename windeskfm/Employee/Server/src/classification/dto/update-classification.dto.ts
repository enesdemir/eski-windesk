import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { CreateClassificationDto } from './create-classification.dto';
import * as moment from 'moment';
import neo4j from "neo4j-driver";


export class UpdateClassificationDto extends  OmitType(CreateClassificationDto,["key"]) {
  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  isActive: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
  code: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  activePointer: boolean;

  // @IsOptional()
  // updatedAt = convertStringToLocalDateTime(moment.tz(moment(),'UTC').toISOString(true).slice(0, -6));
}

// function convertStringToLocalDateTime(localDateTime: string) {
//   return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
// }