import { Body, Controller, Post, Get, Headers, Param, Query, Delete, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';

import { CreateDmnDto } from './dto/create-dmn.dto';
import { DmnService } from './dmn.service';
import { NoCache, PaginationParams } from '@signumtte/ifmcommon/dist';
import { UpdateDmnDto } from './dto/update-dmn.dto';

/**
 * Dmn Controller
 */
@ApiTags('dmn')
@ApiBearerAuth('JWT-auth')
@Controller('dmn')
export class DmnController {
  constructor(private readonly dmnService: DmnService) {}

   
  @ApiBody({
    type: CreateDmnDto,
    description: 'create  Dmn ',
  })
  @Post()
  create(@AuthenticatedUser() user, @Body() createDmnDto: CreateDmnDto, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.create(createDmnDto, header);
  }

  //  
  // @ApiOperation({
  //   description: 'create  Generic Dmn ',
  // })
  // @Post('createGenericDmn')
  // createGenericDmn(@AuthenticatedUser() user, @Headers() header) {
  //   header['user'] = { id: user.sub };
  //   return this.dmnService.createGenericDmn(header);
  // }
  
   
  @ApiOperation({
    description: 'create  Mobile Dmn ',
  })

  @Post('createMobileDmn')
  createMobileDmn(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createMobileDmn(header);
  }

   
  @ApiBody({
    type: UpdateDmnDto,
  })
  @Put(':id')
  update(@AuthenticatedUser() user, @Param('id') id: string, @Body() updateDmnDto: UpdateDmnDto, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.update(id, updateDmnDto, header);
  }

   
  @Get()
  findAll(@Headers() header) {
    return this.dmnService.findAll(header);
  }

   
  @Get('findAllWithPagination')
  @NoCache()
  findAllWithPagination(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.dmnService.findAllWithPagination(neo4jQuery, header);
  }

   
  @Get('findById/:id')
  findById(@Headers() header, @Param('id') id: string) {
    return this.dmnService.findById(id, header);
  }
   
  @Get('findOneByName/:name')
  findOneByName(@Headers() header, @Param('name') name: string) {
    return this.dmnService.findOneByName(name, header);
  }

  @Delete(':id')

   
  remove(@Param('id') id: string, @Headers() header) {
    return this.dmnService.remove(id, header);
  }

  ///////////////////////////////////////////////////////////////////////////////////////////////7
   
  @ApiOperation({
    description: 'create  Generic Dmn V2 ',
  })

  @Post('createGenericDmnV2')
  createGenericDmnV2(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createGenericDmnV2(header);
  }

   
  @ApiOperation({
    description: 'create generic Dmn for Workflow',
  })

  @Post('createGenericDmnForWorkFlow')
  
  createGenericDmnForWorkFlow(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createGenericDmnForWorkFlow(header);
  }


   
  @ApiOperation({
    description: 'create generic Dmn for SLA',
  })

  @Post('createGenericDmnForSLA')

  createGenericDmnForSLA(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createGenericDmnForSLA(header);
  }


  @ApiOperation({
    description: 'create generic Dmn for Group',
  })

  @Post('createGenericDmnForGroup')

  createGenericDmnForGroup(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createGenericDmnForGroup(header);
  }

  @ApiOperation({
    description: 'create generic Dmn for Notification',
  })
  @Post('createGenericDmnForNotification')
  createGenericDmnForNotification(@AuthenticatedUser() user, @Headers() header) {
    header['user'] = { id: user.sub };
    return this.dmnService.createGenericDmnForNotification(header);
  }

  @ApiOperation({
    description: 'Invalidate all DMN cache entries for a workspace',
    summary: 'Clear workspace DMN cache'
  })
  @Delete('cache/workspace/:workspaceId')
  async invalidateWorkspaceCache(
    @AuthenticatedUser() user,
    @Param('workspaceId') workspaceId: string,
    @Headers() header
  ) {
    header['user'] = { id: user.sub };
    
    try {
      await this.dmnService.clearWorkspaceDmnCache(workspaceId);
      return {
        success: true,
        message: `Successfully cleared DMN cache for workspace: ${workspaceId}`,
        workspaceId: workspaceId
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to clear DMN cache for workspace: ${workspaceId}`,
        error: error.message,
        workspaceId: workspaceId
      };
    }
  }

  @ApiOperation({
    description: 'Invalidate cache entries for a specific DMN in a workspace',
    summary: 'Clear specific DMN cache'
  })
  @Delete('cache/workspace/:workspaceId/dmn/:dmnCode')
  async invalidateDmnCache(
    @AuthenticatedUser() user,
    @Param('workspaceId') workspaceId: string,
    @Param('dmnCode') dmnCode: string,
    @Headers() header
  ) {
    header['user'] = { id: user.sub };
    
    try {
      await this.dmnService.invalidateDmnCache(dmnCode, workspaceId);
      return {
        success: true,
        message: `Successfully cleared cache for DMN: ${dmnCode} in workspace: ${workspaceId}`,
        workspaceId: workspaceId,
        dmnCode: dmnCode
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to clear cache for DMN: ${dmnCode} in workspace: ${workspaceId}`,
        error: error.message,
        workspaceId: workspaceId,
        dmnCode: dmnCode
      };
    }
  }

  @ApiOperation({
    description: 'Get cache statistics for a workspace',
    summary: 'View workspace cache info'
  })
  @Get('cache/workspace/:workspaceId/stats')
  async getWorkspaceCacheStats(
    @AuthenticatedUser() user,
    @Param('workspaceId') workspaceId: string,
    @Headers() header
  ) {
    header['user'] = { id: user.sub };
    
    try {
      const stats = await this.dmnService.getWorkspaceCacheStats(workspaceId);
      return {
        success: true,
        workspaceId: workspaceId,
        ...stats
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to get cache stats for workspace: ${workspaceId}`,
        error: error.message,
        workspaceId: workspaceId
      };
    }
  }
}
