import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

/**
 * Update User Dto
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {
  /**
   * updateDate when user successfully logged in
   */
  @IsOptional()
  loginAt: Date;

  /**
   * updateDate when user successfully logged out
   */
  @IsOptional()
  logoutAt: Date;

  /**
   * when user logged in which page user will be landing
   */
  @ApiPropertyOptional()
  @IsOptional()
  landing_page: string;

  /**
   * set user is deleted or not
   */
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  enabled: boolean;

  /**
   * user can change his/her email address
   */
  // @ApiPropertyOptional()
  // @IsOptional()
  // email: string;
}
export class PasswordUpdateDto {
  @ApiProperty()
  @IsString()
  @Length(6, 12)
  password:string;


  @ApiProperty()
  @IsString()
  @Length(6, 12)
  re_password:string;
}