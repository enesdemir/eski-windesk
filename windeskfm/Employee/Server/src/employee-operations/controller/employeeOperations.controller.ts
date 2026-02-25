import {
  Controller,
  Delete,
  Param,
  Headers,
  Put,
  UseInterceptors,
  UploadedFile,
  Req,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { BufferedFile } from 'src/common/interface/file.model';
import { FileInterceptor } from '@nestjs/platform-express';
import { MetricService } from 'src/metrics/metric.service';
import { SubRoles } from 'src/common/const/roles.enum';
import { EmployeeOperationsService } from '../services/employee-operations.service';

/**
 * Employee Contoller
 */
@ApiTags('Employee')
@ApiBearerAuth('JWT-auth')
@Controller('employee')

export class EmployeeController {
  constructor(private readonly employeeService: EmployeeOperationsService) {}

  /**
   * Get All Users with pagination
   */

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/employee/addPicture/:employeeId')
   
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })

  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  addPictureToEmployee(@Param('employeeId') employeeId: string, @UploadedFile('file') file: BufferedFile, @Headers() header) {
    return this.employeeService.addPictureToEmployee(employeeId, file, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/employee/updatePicture/:employeeId')
   
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  updatePictureOfEmployee(@Param('employeeId') employeeId: string, @UploadedFile('file') file: BufferedFile, @Headers() header) {
    return this.employeeService.updatePictureOfEmployee(employeeId, file, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Delete('/employee/deletePicture/:employeeId')
   
  deletePictureOfEmployee(@Param('employeeId') employeeId: string, @Headers() header) {
    return this.employeeService.deletePictureOfEmployee(employeeId, header);
  }
  
}