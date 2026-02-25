import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BaseObject } from 'src/common/baseobject/base.task.object';



export class SetupNode extends BaseObject  {
  @ApiProperty()
  @IsOptional()
  @IsString()
  name: string;

  realm: string;

  canDelete = false;
}
