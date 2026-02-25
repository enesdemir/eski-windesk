import { Controller, Get, Post, Body, Param, Delete, Headers, UseGuards } from '@nestjs/common';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { AssetRelationService } from '../services/asset.relation.service';
import { CreateAssetRelationDto } from '../dto/asset.relation.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { CustomRoles } from 'src/common/keycloak/roles.decorator';
import { KeycloakRolesAndGuard } from 'src/common/keycloak/keycloak-roles.guard';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('structureAssetRelation')
@ApiBearerAuth('JWT-auth')
@Controller('structureAssetRelation')
export class AssetRelationController {
  constructor(private readonly structureRelationService: AssetRelationService) {}

  // // 
  // @ApiBody({
  //   type: CreateAssetRelationDto,
  //   description: 'create  structure-asset relation',
  // })
  // @Post('/:key')
  // createAssetVirtualRelation(@Param('key') key: string, @Body() createAssetRelationDto: CreateAssetRelationDto) {
  //   return this.structureRelationService.create(key, createAssetRelationDto);
  // }

  // @Delete('/:key/:referenceKey')
  // @Unprotected()
  // remove(@Param('key') key: string, @Param('referenceKey') referenceKey: string) {
  //   return this.structureRelationService.remove(key, referenceKey);
  // }
  

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.structureRelationService.findOneNode(key, header);
  }

   
  @ApiBody({
    type:IdentifierLabelDto,
    description: 'get  structure-asset by id and label',
  })

  @CustomRoles(SubRoles.ReadArchitecture,SubRoles.ReadMaterial,SubRoles.ReadResource,'Read Asset Component')
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/getAsset')
  findAssetsInStructure(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    return this.structureRelationService.findAssetsInStructure(identifierLabelDto, header);
  }

}
