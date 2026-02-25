import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEmail, IsOptional, IsString, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

export class SendEmailRequestDto {
  @ApiProperty({ type: [String], description: 'Array of user email addresses' })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsEmail({}, { each: true })
  userMails?: string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  subject: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  text: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  html?: string;
}

export interface EmailData {
  to: string[];
  subject: string;
  templateKey: string;
  replacements: { [key: string]: string };
  realm: string;
}
