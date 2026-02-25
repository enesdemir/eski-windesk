import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Headers,
  UseInterceptors,
  UploadedFiles,
  Version,
  Get,
} from '@nestjs/common';

import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { FileUploadDto, FileUploadWithLinksDto } from '../dto/create-task.dto';
import { IdentifierLabelVariableNameValueDto } from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { SubRoles } from 'src/common/const/roles.enum';
import { CallService } from '../services/call.service';

/**
 * Call Controller
 */
@ApiTags('call')
@ApiBearerAuth('JWT-auth')
@Controller('call')
export class CallController {
  constructor(private readonly callService: CallService) {}

  @ApiBody({
    type: IdentifierLabelVariableNameValueDto,
    description: 'add files to call',
  })
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('addFiles/:callId/:callKey')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type: FileUploadDto,
  })
  @ApiConsumes('multipart/form-data')
  addFiles(
    @AuthenticatedUser() user,
    @Param('callId') taskId: string,
    @Param('callKey') taskKey: string,
    @UploadedFiles() files: FileUploadDto,
    @Headers() header,
  ) {
    header['user'] = { id: user.sub };
    return this.callService.addFiles(taskId, taskKey, files, header);
  }

  // Gerekirse açılır
  
  // @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  // @Post("set/jobid/to/appointmenttask")
  // setJobIdToAppointmentTask(@Body() data:IdentifierLabelDto ,@Headers() header) {
  //   return this.callService.setJobIdToAppointmentTask(data, header);
  // }

  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('connect/appointment-task/:callUid/:taskCode')
  connectCallToExistingAppointmentTask(
    @Param('callUid') callUid: string,
    @Param('taskCode') taskCode: string,
  ) {
    return this.callService.connectCallToExistingAppointmentTask(callUid, taskCode);
  }

}
