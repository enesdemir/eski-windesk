import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class SendSMSRequestDto {
  @ApiProperty()
  @IsNotEmpty()
  phone: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Length(1, 918)
  content: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  person: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  periodUid: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  personUid: string;
}

export class SendSMSRequestExtendedDto extends SendSMSRequestDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  periodUid: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  personUid: string;
}
