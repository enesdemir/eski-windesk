import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../entities/type.enum';

export class CreateNotificationDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  description: string;
  @ApiProperty()
  type: NotificationType;
  @ApiProperty()
  payload: object;
}

export class CreateNotificationWithUserIdDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  description: string;
  @ApiProperty()
  type: NotificationType;
  @ApiProperty()
  operationType: string;
  @ApiProperty()
  payload: object;
  @ApiProperty()
  userId: string;
}
