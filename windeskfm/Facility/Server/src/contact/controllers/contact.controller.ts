import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Headers,
  Header,
  UseInterceptors,
  Res,
  UploadedFile,
} from '@nestjs/common';
import { ContactService } from '../services/contact.service';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { CreateContactDto } from '../dto/create-contact.dto';
import { UpdateContactDto } from '../dto/update-contact.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('contact')
@ApiBearerAuth('JWT-auth')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('')
   
  @NoCache()
  findOne(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.contactService.findOne(header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/findOne/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.contactService.findOneNodeById(id, header);
  }
  
  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('totalCount')
   
  @NoCache()
  findOneTotalCount(@Headers() header) {
    return this.contactService.findOneTotalCount(header);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/search')
   
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.contactService.findWithSearchString(header, neo4jQuery, searchString);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/searchByColumn')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
    console.log('here');
    
    return this.contactService.findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/search/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.contactService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/searchByColumn/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnOrderSearchedString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.contactService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/search/totalCount')
   
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.contactService.findWithSearchStringTotalCount(header, searchString);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.contactService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.contactService.findOneNode(key, header);
  }

   
  @ApiBody({
    type: CreateContactDto,
    description: 'create  contact',
  })
  @Roles({ roles: [SubRoles.CreateContactList] })
  @Post()
  create(@Body() createContactDto: CreateContactDto, @Headers() header) {
    return this.contactService.create(createContactDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateContactList] })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateContactDto: UpdateContactDto, @Headers() header) {
    return this.contactService.update(id, updateContactDto, header);
  }

  @Roles({ roles: [SubRoles.DeleteContactList] })
  @Delete(':id')
   
  remove(@Param('id') id: string, @Headers() header) {
    return this.contactService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.CreateContactList] })
  @Post('/excel/import/addContactswithCobie')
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
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single excel file',
  })
  @ApiConsumes('multipart/form-data')
  addContacts(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterface) {
    return this.contactService.addContacts(file, header);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/excel/export/getContacts')
  @NoCache()
   
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="contacts.xlsx"')
  getContactByRealmAndByLanguage(@Res() res, @Headers() header: UserInformationInterface) {
    return this.contactService.getContactByRealmAndByLanguage(res, header);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/getProps/:email')
  //  
  @NoCache()
  getPropsOfContact(@Param('email') email: string, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.contactService.getPropsOfContact(email, header);
  }

  @Roles({ roles: [SubRoles.ReadContactList] })
  @Get('/getProps/byId/:id')
   
  @NoCache()
  getPropsOfContactById(@Param('id') id: string, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.contactService.getPropsOfContactById(id, header);
  }


   
  @ApiBody({
    type: CreateContactDto,
    description: 'example create contact',
  })
  @Roles({ roles: [SubRoles.CreateContactList] }) 
  @Post('/contactExample')
  contactExample(@Body() createContactDto: CreateContactDto, @Headers() header) {
    return this.contactService.contactExample(createContactDto, header);
  }
}
