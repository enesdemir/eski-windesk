import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";

import { Controller, Post, UploadedFiles, UseInterceptors, Headers, Body } from "@nestjs/common";
import { AnyFilesInterceptor } from "@nestjs/platform-express";
import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
import { UserRoles } from "src/common/const/keycloak.role.enum";
import { AnnouncementService } from "../announcement.service";

@ApiTags('announcement')
@ApiBearerAuth('JWT-auth')
@Controller('announcement')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) { }

}