import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/**
 * POST /user/forget-password?-query-
 */
//Request
export class SendForgetPasswordWithUsernameQueryDto {
  @ApiProperty({
    description: 'Username',
    example: 'user1',
    type: String,
  })
  @IsNotEmpty()
  @IsString()
  username: string;
}

//Response
export class SendForgetPasswordWithUsernameResponseDto {
  @ApiProperty({
    description: 'Message',
    example: 'Email sent',
  })
  message: string;
}
