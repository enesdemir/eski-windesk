import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export enum Gender {
  ERKEK = 'Erkek',
  KADIN = 'Kadin',
}

/**
 * FreeIPA User Creation DTO
 */
export class FreeIPAUserDto {
  @ApiProperty({ description: 'User ID (UID)' })
  @IsString()
  uid: string;

  @ApiProperty({ description: 'First Name (Given Name)' })
  @IsString()
  givenname: string;

  @ApiProperty({ description: 'Last Name (Surname)' })
  @IsString()
  sn: string;

  @ApiProperty({ description: 'Display Name' })
  @IsString()
  displayname: string;

  @ApiProperty({ description: 'User Password' })
  @IsString()
  userpassword: string;

  @ApiProperty({ description: 'TC Kimlik No', required: false })
  @IsOptional()
  @IsString()
  tcno?: string;

  @ApiProperty({ enum: Gender, description: 'Cinsiyet', required: false })
  @IsOptional()
  @IsEnum(Gender)
  cinsiyet?: Gender;

  @ApiProperty({ description: 'MYM Flag', required: false })
  @IsOptional()
  mym?: number;

  @ApiProperty({ description: 'Personel No', required: false })
  @IsOptional()
  @IsString()
  personelno?: string;

  @ApiProperty({ description: 'Pozisyon Adı', required: false })
  @IsOptional()
  @IsString()
  pozisyonadi?: string;

  @ApiProperty({ description: 'Sicil No', required: false })
  @IsOptional()
  @IsString()
  sicilno?: string;

  @ApiProperty({ description: 'Employee Type (Personel türü)', required: false })
  @IsOptional()
  @IsString()
  employeetype?: string;

  @ApiProperty({ description: 'Birim Adı', required: false })
  @IsOptional()
  @IsString()
  birimadi?: string;

  @ApiProperty({ description: 'Email Address', required: false })
  @IsOptional()
  @IsString()
  mail?: string;

  @ApiProperty({ description: 'Mobile Phone', required: false })
  @IsOptional()
  @IsString()
  mobile?: string;
}

/**
 * FreeIPA User Update DTO (for step 2)
 */
export class FreeIPAUserUpdateDto {
  @ApiProperty({ description: 'User ID (UID)' })
  @IsString()
  uid: string;

  @ApiProperty({ description: 'TC Kimlik No', required: false })
  @IsOptional()
  @IsString()
  tcno?: string;

  @ApiProperty({ enum: Gender, description: 'Cinsiyet', required: false })
  @IsOptional()
  @IsEnum(Gender)
  cinsiyet?: Gender;

  @ApiProperty({ description: 'MYM Flag', required: false })
  @IsOptional()
  mym?: number;

  @ApiProperty({ description: 'Personel No', required: false })
  @IsOptional()
  @IsString()
  personelno?: string;

  @ApiProperty({ description: 'Pozisyon Adı', required: false })
  @IsOptional()
  @IsString()
  pozisyonadi?: string;

  @ApiProperty({ description: 'Sicil No', required: false })
  @IsOptional()
  @IsString()
  sicilno?: string;

  @ApiProperty({ description: 'Employee Type (Personel türü)', required: false })
  @IsOptional()
  @IsString()
  employeetype?: string;

  @ApiProperty({ description: 'Birim Adı', required: false })
  @IsOptional()
  @IsString()
  birimadi?: string;

  @ApiProperty({ description: 'Email Address', required: false })
  @IsOptional()
  @IsString()
  mail?: string;

  @ApiProperty({ description: 'Mobile Phone', required: false })
  @IsOptional()
  @IsString()
  mobile?: string;

  // setattr
  @ApiProperty({ description: 'setattr', required: false })
  @IsOptional()
  setattr?: string[];


  @ApiProperty({ description: 'krbPasswordExpiration', required: false })
  @IsOptional()
  @IsString()
  krbPasswordExpiration?: string;
}
