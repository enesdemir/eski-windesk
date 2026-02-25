import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  Header,
  Query,
  UploadedFile,
  UseInterceptors,
  Res,
  UploadedFiles,
} from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { isValidFormData, isValidObject } from '@signumtte/ifmcommon';

import { CreateTypesDto, TypeGetDto, TypeSuperSet, TypeSuperSetEnum } from '../dto/create.types.dto';

import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { CheckListsService } from '../services/checklists.service';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('types')
@ApiBearerAuth('JWT-auth')
@Controller('types')
export class CheckListController {
  constructor(private readonly checkListService: CheckListsService) {}

   
  @ApiBody({
    type: CreateTypesDto,
    description: 'create  Types ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateMaintenanceChecklist,SubRoles.CreateSupportChecklist] })
  @Post()
  async create(@Body() createTypesDto: any, @Headers() header, @UploadedFiles() files: Array<Express.Multer.File>) {
    if (createTypesDto['parent'] == undefined) {
      const pr = await isValidObject<CreateTypesDto>(createTypesDto, CreateTypesDto);
      return this.checkListService.createCheckList(pr, header);
    }
    const pr = await isValidFormData<CreateTypesDto>(createTypesDto, 'parent', CreateTypesDto);
    return this.checkListService.createCheckList(pr, header);
  }
}
