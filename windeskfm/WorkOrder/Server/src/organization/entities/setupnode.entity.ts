import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from 'src/common/baseobject/base.workorder.object';


export class SetupNode extends BaseWorkOrderObject {
  @ApiProperty()
  @IsOptional()
  @IsString()
  name: string;

  realm: string;

  canDelete = false;
}
export class SetupNodeOgm extends BaseWorkOrderObjectOgm {
  @ApiProperty()
  @IsOptional()
  @IsString()
  name: string;

  realm: string;

  canDelete = false;
}
