import { Body, Controller, Get, Headers, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

import { InfraService } from './infra.service';

import { NoCache } from '@signumtte/ifmcommon';
import { FileInterceptor } from '@nestjs/platform-express';
import { Unprotected } from 'nest-keycloak-connect';
import { InfraDto } from './dto/infra.dto';



@ApiTags('Infra')
@ApiBearerAuth('JWT-auth')
@Controller('infra')
export class InfraController {
  constructor(private readonly infraService: InfraService) {}

  @ApiOperation({
    summary: 'Gets all facilities ',
    description:
      'If you want to get all facilities in your organization use this route. It takes no path or query params',
  })
  @ApiOperation({
    summary: 'Gets facility with realm ',
    description:
      'If you want to get specific facility in your organization use this route. It takes  query params which is  realm',
  })
  @Get('')
  @NoCache()
  @Unprotected()
    createConstraints() {
    return this.infraService.createConstraints();
  }

  @ApiOperation({
      summary: 'create facility infra nodes ',
      description: 'create facility infra nodes ',
    })
  @Post('')
  @Unprotected()
    createInfraNodes() {
      return this.infraService.create();
    }

 
    @ApiOperation({
      summary: 'create organization nodes',
      description: 'create organization nodes',
    })
    @Unprotected()
    @Post('createOrganizationNodes')
    async createOrganizationNodes(@Body() infraDto:InfraDto) {

      return this.infraService.createOrganizationNodes(infraDto.realm);
    }  


    


    // @ApiOperation({
    //   summary: 'Gets facility with realm  (TEMP) ',
    //   description:
    //     'If you want to get specific facility in your organization use this route. It takes  query params which is  realm',
    // })
    // @Get('TEMP')
    // @NoCache()
    // @Unprotected()
    //   createConstraints1() {
    //   return this.infraService.createConstraints1();
    // }
  
    // @ApiOperation({
    //     summary: 'create facility infra nodes (TEMP) ',
    //     description: 'create facility infra nodes ',
    //   })
    // @Post('TEMP')
    //   createInfraNodes1(@Headers() header,) {
    //     return this.infraService.create1({header});
    //   }
   
    //   @ApiOperation({
    //     summary: 'create organization nodes (TEMP)',
    //     description: 'create organization nodes',
    //   })
    
    //   @Post('createOrganizationNodes/TEMP')
    //   async createOrganizationNodes1(@Body() infraDto:InfraDto) {
  
    //     return this.infraService.createOrganizationNodes1(infraDto.realm);
    //   }  



}
