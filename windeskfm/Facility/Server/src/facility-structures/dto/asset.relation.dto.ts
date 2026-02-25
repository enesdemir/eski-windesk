import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

export class CreateAssetRelationDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  referenceKey: string;
}

export class LabelsDto {
  @ApiProperty()
  labels: string[] = [''];
}


export enum StructureType {
  FacilityStructure ="FacilityStructure",
  Building = 'Building',
  Block = 'Block',
  Floor = 'Floor',
  Space = 'Space',
}
