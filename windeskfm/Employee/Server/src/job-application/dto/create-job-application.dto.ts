import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
  ValidateNested,
  ValidateIf,
  MinLength,
  MaxLength,
  ArrayMaxSize,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

class TargetWorkLocationDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  key?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  id?: string;
}

class LanguageDto {
  @ApiProperty()
  @IsString()
  language: string;

  @ApiProperty()
  @IsString()
  level: string; // BEGINNER, INTERMEDIATE, ADVANCED, NATIVE
}

class AdditionalEducationDto {
  @ApiProperty()
  @IsString()
  educationLevel: string;

  @ApiProperty()
  @IsString()
  schoolName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  graduationPlace?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  graduationYear?: string;
}

class MainWorkExperienceDto {
  @ApiProperty()
  @IsString()
  lastWorkplaceName: string;

  @ApiProperty()
  @IsString()
  jobTitle: string;

  @ApiProperty()
  @IsString()
  startDate: string; // YYYY-MM-DD

  @ApiProperty()
  @IsString()
  @IsOptional()
  endDate?: string; // YYYY-MM-DD (null if currently working)

  @ApiProperty()
  @IsString()
  @IsOptional()
  leavingReason?: string;
}

class AdditionalWorkExperienceDto {
  @ApiProperty()
  @IsString()
  workplaceName: string;

  @ApiProperty()
  @IsString()
  jobTitle: string;

  @ApiProperty()
  @IsString()
  startDate: string; // YYYY-MM-DD

  @ApiProperty()
  @IsString()
  @IsOptional()
  endDate?: string; // YYYY-MM-DD

  @ApiProperty()
  @IsString()
  @IsOptional()
  leavingReason?: string;
}

class WorkExperienceDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  hasWorkedBefore?: string; // "evet" or "hayir"

  @ApiProperty({ type: MainWorkExperienceDto })
  @ValidateNested()
  @Type(() => MainWorkExperienceDto)
  @IsOptional()
  mainExperience?: MainWorkExperienceDto;

  @ApiProperty({ type: [AdditionalWorkExperienceDto] })
  @IsArray()
  @ArrayMaxSize(4, { message: 'Maximum 4 additional work experiences allowed' })
  @ValidateNested({ each: true })
  @Type(() => AdditionalWorkExperienceDto)
  @IsOptional()
  additionalExperiences?: AdditionalWorkExperienceDto[];
}

class ReferenceDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  profession?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone?: string;
}

class DocumentDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  filename: string;

  @ApiProperty()
  @IsString()
  file: string; // base64 encoded
}

export class CreateJobApplicationDto {
  @ApiProperty()
  @IsString()
  firstName: string;

  @ApiProperty()
  @IsString()
  lastName: string;

  @ApiProperty()
  @IsString()
  tcNumber: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  phone: string;

  @ApiProperty()
  @IsString()
  birthDate: string;

  @ApiProperty()
  @IsString()
  birthPlace: string;

  @ApiProperty()
  @IsString()
  gender: string;

  @ApiProperty()
  @IsString()
  maritalStatus: string;

  @ApiProperty()
  @IsNumber()
  numberOfChildren: number;

  @ApiProperty()
  @IsString()
  residenceAddress: string;

  @ApiProperty()
  @IsString()
  profession: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  educationLevel?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  graduationYear?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  graduationPlace?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolNameAndDepartment?: string;

  @ApiProperty({ type: [AdditionalEducationDto] })
  @IsArray()
  @ArrayMaxSize(3, { message: 'Maximum 3 additional educations allowed' })
  @ValidateNested({ each: true })
  @Type(() => AdditionalEducationDto)
  @IsOptional()
  additionalEducations?: AdditionalEducationDto[];

  @ApiProperty()
  @ValidateIf((o) => o.gender === 'MALE' || o.gender === 'erkek')
  @IsString({ message: 'Military status is required for males' })
  militaryStatus?: string;

  @ApiProperty()
  @ValidateIf((o) => o.militaryStatus === 'EXEMPT' || o.militaryStatus === 'muaf')
  @IsString({ message: 'Military exemption reason is required when military status is EXEMPT' })
  militaryExemptionReason?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  retirementStatus?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  hasPhysicalDisability?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  hasCriminalRecord?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  currentlyWorking?: boolean;

  @ApiProperty({ type: WorkExperienceDto })
  @ValidateNested()
  @Type(() => WorkExperienceDto)
  @IsOptional()
  workExperience?: WorkExperienceDto;

  @ApiProperty()
  @IsString()
  @IsOptional()
  iskurRegistrationNumber?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  computerSkillLevel?: string;

  @ApiProperty()
  @IsString()
  preferredWorkLocation: string;

  @ApiProperty({ type: [LanguageDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LanguageDto)
  @IsOptional()
  languages?: LanguageDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  certifications?: string[];

  @ApiProperty({ type: [ReferenceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReferenceDto)
  @ArrayMinSize(1, { message: 'At least one reference is required' })
  references: ReferenceDto[];

  // Position Information
  @ApiProperty()
  @IsString()
  targetPosition: string;

  @ApiProperty()
  @ValidateIf((o) => o.targetPosition === 'OTHER' || o.targetPosition === 'diger')
  @IsString({ message: 'Other position description is required when target position is OTHER' })
  otherPositionDescription?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  targetDepartment?: string;

  @ApiProperty({ type: TargetWorkLocationDto })
  @ValidateNested()
  @Type(() => TargetWorkLocationDto)
  targetWorkLocation: TargetWorkLocationDto;

  // Documents
  @ApiProperty({ type: [DocumentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocumentDto)
  @IsOptional()
  documents?: DocumentDto[];

  // System Information
  @ApiProperty()
  @IsBoolean()
  hasAcceptedDeclaration: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  cvType?: string; // normal, yedek, havuz
}
