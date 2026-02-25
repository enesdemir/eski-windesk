import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
const moment =require('moment');
import { CreateWorkSpaceDto } from './create-workspace.dto';

import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';


/**
 * Update WorkSpace Dto
 */
export class UpdateWorkSpaceDto extends PartialType(CreateWorkSpaceDto) {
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
  
   /**
   * update isArchived when workspace updated
   */
   @ApiPropertyOptional({ type: Boolean })
   @IsOptional()
   isArchived: boolean;

  //   /**
  //  * update isPinned when workspace updated
  //  */
  //   @ApiPropertyOptional({ type: Boolean })
  //   @IsOptional()
  //   isPinned: boolean;

  //   /**
  //  * update isDefault when workspace updated
  //  */
  //   @ApiPropertyOptional({ type: Boolean })
  //   @IsOptional()
  //   isDefault: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  isCanceled: boolean = false;

}

function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
