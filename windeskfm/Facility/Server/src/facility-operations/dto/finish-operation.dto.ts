import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, IsOptional, IsBoolean } from 'class-validator';


class Component {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tagNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  key: string;

  @ApiProperty()
  @IsBoolean()
  isDesigoComponent: boolean;
}

class ComponentsOfSpace {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  components: Component[];

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  spaceName: string;
}

export class FinishOperationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  key: string;

  // divde operation

  @ApiProperty()
  @IsOptional()
  space1: ComponentsOfSpace;

  @ApiProperty()
  @IsOptional()
  space2: ComponentsOfSpace;
}
