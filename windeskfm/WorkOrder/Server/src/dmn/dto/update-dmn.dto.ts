import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { CreateDmnDto } from './create-dmn.dto';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
const moment = require('moment');
import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';
/**
 * Update WorkSpace Dto
 */
export class UpdateDmnDto extends PartialType(CreateDmnDto) {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  dmnValue: string;
  /**
   * updateDate when workspace updated
   */
  @IsOptional()
  updatedAt: LocalDateTime = convertStringToLocalDateTime(moment.tz(moment(),'UTC').toISOString(true).slice(0,-6));

  /**
   * update isActive when workspace updated
   */
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  isActive: boolean;

  /**
   * update isDeleted when workspace updated
   */
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  isDeleted: boolean = false;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  isCanceled: boolean = false;
}
function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}