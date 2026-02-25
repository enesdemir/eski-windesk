import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';
//import moment from 'moment';
export class CreateInventoryDto {
  @ApiProperty()
  @IsNotEmpty()
  userId: string; // user, other  or any type
}
