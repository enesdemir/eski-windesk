import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { IsStringWithI18nMessage, i18nValidationMessageEnum } from '@signumtte/ifmcommon/dist';

export class NotificationObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class NotificationDeleteDto {
  @ApiProperty({
    isArray: true,
    type: NotificationObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => NotificationObject)
  notificationIdArray: NotificationObject[];
}

export class PaginationParamsForNotification {
  /**
   * Channel to which notifications
   */
  @ApiProperty({required:false})
  @IsOptional()
  channel?: string;

  /**
   * Subscriber
   */

  @ApiProperty({required:false})
  @IsOptional()
  subscriberId?: string;

  /**
   * Page number
   */
  @ApiProperty({required:false})
  @IsOptional()
  page?: number = 1;

  /**
   * Limit number(how many items per page)
   */
  @ApiProperty({required:false})
  @IsOptional()
  limit?: number = 200;

  /**
   * Transaction Id
   */
  @ApiProperty({required:false})
  @IsOptional()
  transactionId?: string[];
}
