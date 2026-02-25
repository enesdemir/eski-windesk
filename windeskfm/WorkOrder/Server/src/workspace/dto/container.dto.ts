import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { ContainerType } from './all-workspace-user.dtos';

/**
 * Create WorkSpace Dto
 */
export class CreateDocumentToContainerDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;
}