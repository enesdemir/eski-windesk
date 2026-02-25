import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Controller, Post, Body, Get, Param, Headers, UseInterceptors, Query } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { GetUserIdInterceptor } from '../common/decorators/get-userid.decorator';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { NotificationStatus } from './entities/status.enum';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { DeletePushNotificationTokenDto, SubmitPushNotificationTokenDto } from './dto/submit-push-notification-token.dto';

@ApiTags('notification')
@Controller('notification')
@ApiBearerAuth('JWT-auth')
@UseInterceptors(GetUserIdInterceptor)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // will be delted
  @ApiBody({ type: CreateNotificationDto })
  @Post()
  async create(@Body() createNotificationDto, @Headers() header) {
    return this.notificationService.create(createNotificationDto, header);
  }

  @Get()
  @NoCache()
  async findByUserId(
    @Headers('') header,
    @Query('page') page: number,
    @Query('limit') limit: number,
    @Query('status') status: NotificationStatus,
  ) {
    return this.notificationService.findByUserId(page, limit, status, header);
  }

  // just update the is_read field
  @ApiBody({ type: UpdateNotificationDto })
  @Post('updateNotification/:id')
  async updateNotification(@Param('id') notificationId: string, @Body() updateNotificationDto, @Headers('') header) {
    return this.notificationService.updateNotification(notificationId, updateNotificationDto, header);
  }

  @Post('deleteNotification/:id')
  async deleteNotification(@Param('id') notificationId: string, @Headers('') header) {
    return this.notificationService.deleteNotification(notificationId, header);
  }

  @Post('deleteAllNotifications')
  async deleteAllNotifications(@Headers('') header) {
    return this.notificationService.deleteAllNotifications(header);
  }

  @Post('readAllNotifications')
  async readAllNotifications(@Headers('') header) {
    return this.notificationService.readAllNotifications(header);
  }

  @ApiBody({ type: SubmitPushNotificationTokenDto })
  @Post('submitPushNotificationToken')
  async submitPushNotificationToken(@Body() submitPushNotificationTokenDto, @Headers('') header) {
    return this.notificationService.submitPushNotificationToken(submitPushNotificationTokenDto, header);
  }

  @ApiBody({ type: DeletePushNotificationTokenDto })
  @Post('deletePushNotificationTokenFromUser')
  async deletePushNotificationTokenFromUser(@Body() dto, @Headers('') header) {
    return this.notificationService.deletePushNotificationTokenFromUser(dto, header);
  }

  // @ApiBody({ type: RecievedPushNotificationDto }) -(berkay)
  // @Post('recievedPushNotificatin')
  // async recievedPushNotificatin(@Body() recievedPushNotificationDto) {
  //   return this.notificationService.recievedPushNotificatin(recievedPushNotificationDto);
  // }

  // @ApiBody({ type: Object })
  // @Post('getPushTokensByUserReferenceIds')
  // async getPushTokensByUserReferenceIds(@Body() dto) {
  //   return this.notificationService.getDevicesByUserReferenceIds(dto);
  // }
}
