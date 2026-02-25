import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateFormMainDto {

  @ApiProperty()
  @IsString()
  realm: string = 'IFM';

  @ApiProperty()
  @IsOptional()
  label: string = 'Root';

  @ApiProperty()
  @IsOptional()
  isConnectedWithRoot: boolean = false;
}
