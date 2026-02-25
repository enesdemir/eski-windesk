import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateOrganizationDto {


  @ApiProperty()
  @IsString()
  realm: string;

  @ApiProperty()
  @IsString()
  key: string;
}
