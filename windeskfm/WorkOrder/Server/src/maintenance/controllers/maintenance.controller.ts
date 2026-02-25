import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { MaintenanceService } from "../maintenance.service";
import { Controller, Post, UploadedFiles, UseInterceptors, Headers, Body } from "@nestjs/common";
import { AnyFilesInterceptor } from "@nestjs/platform-express";
import { FileUploadDto, FileUploadDtoV2 } from "src/task/dto/create-task.dto";
import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
import { UserRoles } from "src/common/const/keycloak.role.enum";
import { SubRoles } from "src/common/const/roles.enum";

@ApiTags('maintenance')
@ApiBearerAuth('JWT-auth')
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Post('addFiles')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
   type:FileUploadDtoV2
  })
   
  @ApiConsumes('multipart/form-data')
  addFiles( @AuthenticatedUser() user ,@Body("body") body, @UploadedFiles() files: Express.Multer.File[], @Headers() header){

    body = JSON.parse(body);
    header['user']={id:user.sub};
    return this.maintenanceService.addFilesV2(body,files,header);
  }

  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Post('addFilesV2Mobile')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
   type:FileUploadDtoV2
  })
   
  @ApiConsumes('multipart/form-data')
  addFilesV2Mobile( @AuthenticatedUser() user ,@Body() body, @UploadedFiles() files: Express.Multer.File[], @Headers() header){

    header['user']={id:user.sub};
    return this.maintenanceService.addFilesV2Mobile(body,files,header);
  }

}