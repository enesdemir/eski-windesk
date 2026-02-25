import { Controller, Get, Param, Query, Headers, Post, Body, Put, UseGuards } from '@nestjs/common';
import {
  RollBackUsedOfSpareDto,
  UpdateUserInventoryMaterialDto,
  UpdateUserInventoryReservedUsedMaterialDto,
} from './dto/update-inventory.dto';
import { NoCache } from '@signumtte/ifmcommon';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { InventoryService } from './services/inventory.service';
import { CheckMaterialExistenceDto, CheckMaterialExistenceForCertainFallOutDto } from './dto/get-multiple-warehouse.dto';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { CustomRoles } from 'src/common/keycloak/roles.decorator';
import { KeycloakRolesAndGuard } from 'src/common/keycloak/keycloak-roles.guard';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('inventory')
@ApiBearerAuth('JWT-auth')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/userInventory')
  async getUserInventory(@AuthenticatedUser() user, @Headers() header) {
    header.user = user;
    header.user['id'] = header.user['sub'];
    return this.inventoryService.getUserInventory(header);
  }

  @CustomRoles(SubRoles.UpdateUser,SubRoles.UpdateMaterial)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/update')
  //@Unprotected()
  @ApiBody({
    type: UpdateUserInventoryMaterialDto,
    description: 'update WareHouse Materials, used instead of kafka temporary',
  })
  @NoCache()
  async updateWareHouseMaterial(
    @Headers() header,
    @Body() updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto,
  ) {
    return await this.inventoryService.updateUserInventoryMaterials(updateUserInventoryMaterialDto, header);
  }

  @CustomRoles(SubRoles.UpdateUser,SubRoles.UpdateResource)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/update/for/resource')
  //@Unprotected()
  @ApiBody({
    type: UpdateUserInventoryMaterialDto,
    description: 'update WareHouse Materials, used instead of kafka temporary',
  })
  @NoCache()
  async updateWareHouseMaterialForResource(
    @Headers() header,
    @Body() updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto,
  ) {
    return await this.inventoryService.updateUserInventoryMaterialsForResource(updateUserInventoryMaterialDto, header);
  }

  @CustomRoles(SubRoles.ReadUser,SubRoles.ReadMaterial)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/check-existence')
  //@Unprotected()
  @ApiBody({
    type: [CheckMaterialExistenceDto ],
    description: 'check if required amount of materials exist in user inventory',
  })
  @NoCache()
  async checkMaterialExistenceInWareHouse(
    @Headers() header,
    @Body() checkMaterialExistenceDto: CheckMaterialExistenceDto[],
  ) {
    return await this.inventoryService.checkMaterialExistenceInWareHouse (checkMaterialExistenceDto , header);
  }
  
  @CustomRoles(SubRoles.ReadUser,SubRoles.ReadResource)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/check-existence/for/resource')
  //@Unprotected()
  @ApiBody({
    type: [CheckMaterialExistenceDto ],
    description: 'check if required amount of materials exist in user inventory',
  })
  @NoCache()
  async checkMaterialExistenceInWareHouseForResource(
    @Headers() header,
    @Body() checkMaterialExistenceDto: CheckMaterialExistenceDto[],
  ) {
    return await this.inventoryService.checkMaterialExistenceInWareHouseForResource (checkMaterialExistenceDto , header);
  }


  // @Post('/materials/for/certain/fallOut/check-existence')
  // //@Unprotected()
  // @ApiBody({
  //   type: [CheckMaterialExistenceForCertainFallOutDto],
  //   description: 'check if required amount of materials exist in user inventory',
  // })
  // @NoCache()
  // async checkMaterialExistenceInWareHouseForCertainFallOut(
  //   @Headers() header,
  //   @Body() checkMaterialExistenceForCertainFallOutDto: CheckMaterialExistenceForCertainFallOutDto[],
  // ) {
  //   return await this.inventoryService.checkMaterialExistenceInWareHouseForCertainFallOut(checkMaterialExistenceForCertainFallOutDto, header);
  // }

  @CustomRoles(SubRoles.UpdateUser,SubRoles.UpdateMaterial)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/usedReserved/material')
  //@Unprotected()
  @ApiBody({
    type: UpdateUserInventoryReservedUsedMaterialDto,
    description: 'update used / reserved materials relations to inventory',
  })
  @NoCache()
  async updateUsedReservedMaterial(
    @Headers() header,
    @Body() updateUserInventoryReservedUsedMaterialDto: UpdateUserInventoryReservedUsedMaterialDto,
  ) {
    return await this.inventoryService.updateUsedReservedMaterialWareHouse(
      updateUserInventoryReservedUsedMaterialDto,
      header,
    );
  }
  
  @CustomRoles(SubRoles.UpdateUser,SubRoles.UpdateResource)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/usedReserved/material/for/resource')
  //@Unprotected()
  @ApiBody({
    type: UpdateUserInventoryReservedUsedMaterialDto,
    description: 'update used / reserved materials relations to inventory',
  })
  @NoCache()
  async updateUsedReservedMaterialForResource(
    @Headers() header,
    @Body() updateUserInventoryReservedUsedMaterialDto: UpdateUserInventoryReservedUsedMaterialDto,
  ) {
    return await this.inventoryService.updateUsedReservedMaterialWareHouseForResource(
      updateUserInventoryReservedUsedMaterialDto,
      header,
    );
  }

  @CustomRoles(SubRoles.UpdateUser,SubRoles.UpdateMaterial)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/usedReserved/material/rollBack')
  //@Unprotected()
  @ApiBody({
    type: RollBackUsedOfSpareDto,
    description: 'update  reserved materials rollback',
  })
  @NoCache()
  async rollBackUsedOfSpare(@Headers() header, @Body() rollBackUsedOfSpareDto: RollBackUsedOfSpareDto) {
    return await this.inventoryService.rollBackUsedOfSpare(rollBackUsedOfSpareDto, header);
  }
}
