import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { RolesDto } from '../repositories/credantials.dto';
import { AssigneeType, ContainerType, OperationalType, ProcessType } from './create-group.dto';

/**
 * Create User Dto
 */
export class RolesForGroupsDto {
  @ApiProperty({
    isArray: true,
    type: RolesDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RolesDto)
  roles: RolesDto[];
}

export class ContainerRolesDto {
  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;
}

export class CompositeContainerRolesDto {
  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty()
  @IsString()
  roleName: string;
}

export class ProcessCompositeRolesDto {
  @ApiProperty()
  @IsString()
  roleName: string;

  @ApiProperty({ enum: ProcessType, default: ProcessType.ADD })
  @IsEnum(ProcessType)
  processType: ProcessType;

  @ApiProperty({
    isArray: true,
    type: RolesDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RolesDto)
  rolesForComposite: RolesDto[];
}

/**
 * Create User Dto
 */
export class RolesForContainerAssigneeDto {
  @ApiProperty({
    isArray: true,
    type: RolesDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RolesDto)
  roles: RolesDto[];

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  assigneeId: string;

  @ApiProperty({ enum: AssigneeType, default: AssigneeType.USER })
  @IsEnum(AssigneeType)
  assigneeType: AssigneeType;

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty({ enum: ProcessType, default: ProcessType.ADD })
  @IsEnum(ProcessType)
  processType: ProcessType;

  @ApiProperty({ enum: OperationalType, default: OperationalType.OPERATIONAL_GROUP })
  @IsEnum(OperationalType)
  operationalType: OperationalType;
}

export class RolesForUsersDto {
  @ApiProperty({
    isArray: true,
    type: RolesDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RolesDto)
  roles: RolesDto[];

  @ApiProperty({ isArray: true, type: 'string' })
  @IsArray({ always: true })
  // @ValidateNested({ each: true })
  userIdArray: string[];
}
