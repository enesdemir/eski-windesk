import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { SupportService } from "../support.service";
import { Controller, Post, UploadedFiles, UseInterceptors, Headers, Body } from "@nestjs/common";
import { AnyFilesInterceptor } from "@nestjs/platform-express";
import { FileUploadDto, FileUploadDtoV2 } from "src/task/dto/create-task.dto";
import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
import { UserRoles } from "src/common/const/keycloak.role.enum";
import { SubRoles } from "src/common/const/roles.enum";

@ApiTags('support')
@ApiBearerAuth('JWT-auth')
@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Post('addFiles')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
   type:FileUploadDtoV2
  })
   
  @ApiConsumes('multipart/form-data')
  addFiles( @AuthenticatedUser() user ,@Body("body") body, @UploadedFiles() files: Express.Multer.File[], @Headers() header){

    body = JSON.parse(body);
    header['user']={id:user.sub};
    return this.supportService.addFilesV2(body,files,header);
  }

}