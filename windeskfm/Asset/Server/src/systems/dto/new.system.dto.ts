import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { SystemsDto } from 'src/systems/dto/systems.dto';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';

export class NewSystem {
  @ApiProperty()
  @IsNotEmpty()
  parentId: string;

  @ApiProperty()
  @IsNotEmpty()
  systemsDto: SystemsDto;

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}
