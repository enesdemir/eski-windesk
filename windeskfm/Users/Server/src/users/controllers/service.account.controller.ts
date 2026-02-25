import { ApiBody, ApiTags } from "@nestjs/swagger";
import { ServiceAccountService } from "../services/service.account.service";
import { Body, Controller, Get, Headers, Post } from "@nestjs/common";
import { Unprotected } from "nest-keycloak-connect";
import { Role, ServiceAccountDto } from "../dto/service.account.dto";


@ApiTags('Service Account')
@Controller('service-account')
export class ServiceAccountController {
  constructor(private readonly serviceAccountService: ServiceAccountService) {}

  @Post('login')
  @Unprotected()
  @ApiBody({
    type: ServiceAccountDto,
    description: 'Store User structure',
  })
    async login(@Body() data: ServiceAccountDto) {
      return this.serviceAccountService.login(data);
    }

  // @Post('create-role')
  // @Unprotected()
  // @ApiBody({
  //   isArray: true,
  //   type: Role,
  //   description: 'create role for service account',
  // })
  //   async createRole(@Body() data: Role[]) {
  //     // return this.serviceAccountService.createRole(data);
  //    return  this.serviceAccountService.addRolesToUser(data);
  //   }
}