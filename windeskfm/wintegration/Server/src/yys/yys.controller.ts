import { Body, Controller, Post, Headers, Get, Param, Delete } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateYYSDto } from './dto/create.yys.dto';
import { YYSAddClassificationDto } from './dto/yys.addClassification.dto';
import { YYSRequestStateDto } from './dto/yys.sendRequestState.dto';
import { YYSService } from './yys.service';
import { CreateYYSAnnouncementDto } from './dto/create.announcement.dto';

@ApiTags('YYS')
@ApiBearerAuth('JWT-auth')
@Controller('YYS')
export class YYSController {
  constructor(private readonly yYSService: YYSService) {}

  //@Roles({ roles: [UserRoles.YYS_CREATE] })
  @ApiBody({
    type: CreateYYSDto,
    description: 'create  Types ',
  })
  
  @Post('/createRequest')
  createYYS(@AuthenticatedUser() user, @Body() createYYSDto: CreateYYSDto, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.yYSService.createYYS(createYYSDto, header);
  }

  //@Roles({ roles: [UserRoles.YYS_VIEW] })
  
  @NoCache()
  @Get('/getRequestInfo/:wdId')
  getYYS(@Param('wdId') wdId: number, @Headers() header) {
    return this.yYSService.getYYS(wdId, header);
  }

  //@Roles({ roles: [UserRoles.YYS_CREATE] })
  @ApiBody({
    type: YYSRequestStateDto,
    description: 'send request state to YYSs ',
  })
 
  @Post('/send/requestState')
  sendRequestState(@AuthenticatedUser() user, @Body() yYSRequestStateDto: YYSRequestStateDto, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.yYSService.sendRequestState(yYSRequestStateDto, header);
  }

  //@Roles({ roles: [UserRoles.YYS_CREATE] })
  @ApiBody({
    type: YYSAddClassificationDto,
    description: 'add request type to YYSs ',
  })

  @Post('/add/requestType')
  addRequestType(
    @AuthenticatedUser() user,
    @Body() yYSAddClassificationDto: YYSAddClassificationDto,
    @Headers() header,
  ) {
    header['user'] = { id: user.sub };
    return this.yYSService.addRequestType(yYSAddClassificationDto, header);
  }
  @Delete('/delete/requestType/:requestTypeCode/:language')
  deleteRequestType(
    @AuthenticatedUser() user,
    @Param('requestTypeCode') requestTypeCode: string,
    @Param('language') language: string,
    @Headers() header,
   
    
  ) {
    header['user'] = { id: user.sub };
    return this.yYSService.deleteRequestType(requestTypeCode,language, header);
  }
  

  //@Roles({ roles: [UserRoles.YYS_CREATE] })
  @ApiBody({
    type: CreateYYSAnnouncementDto,
    description: 'add request type to YYSs ',
  })

  @Post('/announcement')
  sendAnnouncement(
    @AuthenticatedUser() user,
    @Body() createYYSAnnouncementDto: CreateYYSAnnouncementDto,
    @Headers() header,
  ) {
    header['user'] = { id: user.sub };
    return this.yYSService.createAnnouncement(createYYSAnnouncementDto, header);
  }
 
  @Post('/announcement/files')
  postAnnouncementFiles(
    @AuthenticatedUser() user,
    @Body() createAnnouncementDto: CreateYYSAnnouncementDto,
    @Headers() header,
  ) {
    header['user'] = { id: user.sub };
    return this.yYSService.postAnnouncementFiles(createAnnouncementDto, header);
  }

  @Post('/complete/create/yys/nodes/listener')
  completeCreateYysNodesListener(
    @AuthenticatedUser() user,
    @Body() message: any,
    @Headers() header,
  ) {
    header['user'] = { id: user.sub };
    return this.yYSService.completeCreateYysNodes(message);
  }
}

/*
eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJyWHlXNldXZEk5UUt1Q25hcWJzcnVWeG8zZ0xJa2R6TWd0ZlNIeVpybWIwIn0.eyJleHAiOjE2NzMzMzIwODQsImlhdCI6MTY3MjQ2ODA4NSwiYXV0aF90aW1lIjoxNjcyNDY4MDg0LCJqdGkiOiI0ZTBjMGFjNi1hZDg1LTRlNzItODcwOS1lZTRmZGE3MGFhN2QiLCJpc3MiOiJodHRwOi8vMTcyLjMwLjk5LjEyMTo4MDgwL2F1dGgvcmVhbG1zL0lGTSIsImF1ZCI6WyJyZWFsbS1tYW5hZ2VtZW50IiwiaWZtX2ZhY2lsaXR5X2NsaWVudCIsImFjY291bnQiXSwic3ViIjoiNGFkY2NhODYtMzk4MS00MDE2LTk0MjEtMmJhYWVhY2M1MThmIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoiZnJvbnQiLCJub25jZSI6ImMwZjdhYWUwLTM0YzItNGNhZi04ZGMxLTY2NjY2ZDUzNWVjMCIsInNlc3Npb25fc3RhdGUiOiIwMjc3YjM5OS04OGFjLTQ5OTQtYmMzNi03ZTliYzBlMGFlNzYiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbImh0dHA6Ly8xNzIuMzAuOTkuMTIxOjMwMDAvKiIsImh0dHA6Ly8xNzIuMzAuOTkuNTA6OTAwMCIsImh0dHA6Ly8xNzIuMzAuOTkuMTIxOjkwMDAqIiwiaHR0cDovL2xvY2FsaG9zdDozMDAwIiwiaHR0cDovL2xvY2FsaG9zdDo5MDAwIiwiaHR0cDovLzE3Mi4zMC45OS41MDozMDAwIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJhZG1pbl9yb2xlIiwib2ZmbGluZV9hY2Nlc3MiLCJ1bWFfYXV0aG9yaXphdGlvbiIsImRlZmF1bHQtcm9sZXMtaWZtIl19LCJyZXNvdXJjZV9hY2Nlc3MiOnsicmVhbG0tbWFuYWdlbWVudCI6eyJyb2xlcyI6WyJ2aWV3LXJlYWxtIiwidmlldy1pZGVudGl0eS1wcm92aWRlcnMiLCJtYW5hZ2UtaWRlbnRpdHktcHJvdmlkZXJzIiwiaW1wZXJzb25hdGlvbiIsInJlYWxtLWFkbWluIiwiY3JlYXRlLWNsaWVudCIsIm1hbmFnZS11c2VycyIsInF1ZXJ5LXJlYWxtcyIsInZpZXctYXV0aG9yaXphdGlvbiIsInF1ZXJ5LWNsaWVudHMiLCJxdWVyeS11c2VycyIsIm1hbmFnZS1ldmVudHMiLCJtYW5hZ2UtcmVhbG0iLCJ2aWV3LWV2ZW50cyIsInZpZXctdXNlcnMiLCJ2aWV3LWNsaWVudHMiLCJtYW5hZ2UtYXV0aG9yaXphdGlvbiIsIm1hbmFnZS1jbGllbnRzIiwicXVlcnktZ3JvdXBzIl19LCJpZm1fZmFjaWxpdHlfY2xpZW50Ijp7InJvbGVzIjpbImpvaW50c3BhY2VfdXBkYXRlIiwic3lzdGVtX2NyZWF0ZSIsInVzZXJfZGVsZXRlIiwiam9pbnRzcGFjZV92aWV3IiwidXNlcl91cGRhdGUiLCJjb250YWN0X3VwZGF0ZSIsInpvbmVfY3JlYXRlIiwiY29tcG9uZW50X3ZpZXciLCJ6b25lX2V4cG9ydCIsInN5c3RlbV9leHBvcnQiLCJncm91cF92aWV3Iiwid29ya3NwYWNlX21hbmFnZXIiLCJqb2ludHNwYWNlX2RlbGV0ZSIsImNvbnRhY3RfZGVsZXRlIiwiem9uZV92aWV3Iiwid29ya3NwYWNlX3ZpZXciLCJncm91cF9kZWxldGUiLCJ1c2VyX3ZpZXciLCJ0eXBlX2RlbGV0ZSIsImZhY2lsaXR5X2NsaWVudF9yb2xlX2FkbWluIiwiY29tcG9uZW50X2NyZWF0ZSIsInN0cnVjdHVyZV91cGRhdGUiLCJ3b3Jrc3BhY2VfY3JlYXRlIiwiY29tcG9uZW50X2V4cG9ydCIsImNsYXNzaWZpY2F0aW9uX2RlbGV0ZSIsInN5c3RlbV92aWV3Iiwic3lzdGVtX2RlbGV0ZSIsInN0cnVjdHVyZV92aWV3IiwiY29tcG9uZW50X3VwZGF0ZSIsIndvcmtzcGFjZV9hZG1pbiIsInpvbmVfdXBkYXRlIiwiam9pbnRzcGFjZV9leHBvcnQiLCJmYWNpbGl0eV9jbGllbnRfcm9sZV91c2VyIiwicm9sZV92aWV3IiwiY29udGFjdF9jcmVhdGUiLCJjb250YWN0X3ZpZXciLCJ3b3Jrc3BhY2VfdXNlcl9hZG1pbiIsImpvaW50c3BhY2VfY3JlYXRlIiwic3RydWN0dXJlX2RlbGV0ZSIsImNsYXNzaWZpY2F0aW9uX3ZpZXciLCJ0eXBlX2NyZWF0ZSIsIndvcmtzcGFjZV91cGRhdGUiLCJ3b3Jrc3BhY2VfZGVsZXRlIiwiY29udGFjdF9leGNlbF9leHBvcnQiLCJ0eXBlX3VwZGF0ZSIsInN0cnVjdHVyZV9leHBvcnQiLCJjbGFzc2lmaWNhdGlvbl91cGRhdGUiLCJzdHJ1Y3R1cmVfY3JlYXRlIiwiZ3JvdXBfdXBkYXRlIiwidXNlcl9jcmVhdGUiLCJ0eXBlX2V4cG9ydCIsImNvbXBvbmVudF9kZWxldGUiLCJ6b25lX2RlbGV0ZSIsImdyb3VwX2NyZWF0ZSIsInN0cnVjdHVyZS1hc3NldC12aWV3Iiwic3lzdGVtX3VwZGF0ZSIsImNsYXNzaWZpY2F0aW9uX2NyZWF0ZSIsInR5cGVfdmlldyJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsInZpZXctYXBwbGljYXRpb25zIiwidmlldy1jb25zZW50IiwibWFuYWdlLWFjY291bnQtbGlua3MiLCJkZWxldGUtYWNjb3VudCIsIm1hbmFnZS1jb25zZW50Iiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJvcGVuaWQgcHJvZmlsZSBlbWFpbCIsInNpZCI6IjAyNzdiMzk5LTg4YWMtNDk5NC1iYzM2LTdlOWJjMGUwYWU3NiIsImVtYWlsX3ZlcmlmaWVkIjpmYWxzZSwibmFtZSI6IsSwc21ldCBBdGFtZXIgQXRhbGF5IiwicHJlZmVycmVkX3VzZXJuYW1lIjoidXNlcjEiLCJnaXZlbl9uYW1lIjoixLBzbWV0IEF0YW1lciIsImxvY2FsZSI6InRyIiwiZmFtaWx5X25hbWUiOiJBdGFsYXkiLCJlbWFpbCI6ImF0YW1lci5hdGFsYXlAc2lnbnVtdHRlLmNvbSJ9.LDZGKaPRcfVvzfbd8BnU5yimT_Orr95vNQr2ANOnI1X9B_dlVRklfSFBLBtDvvKU8r9XtqPlp85KeEU8Ye0QDSFjdt6a4BZlWPbdMKZlz5q7G6RnlLpcq9pUBfYgye2rJhUsCCYljXZwcORKpjXH6qODbTb_l1gTTzwR4FMEiPQ69MTch49ANFeSg8bdc8qgXaZNB_seXwG-BwW-2pYoMH8HJZCx1ZIwySq4FdehgGnB6LLwabkSJ_SB5kSaxRKkysYF1w7J7OJdSGo1j5ZH2DN4dtbap6ku97WTlq4SPw_hw57KK7FgI0Kt4doGyXU2NgbVWgSFpsGC3Y6BIJuEXQ
*/
