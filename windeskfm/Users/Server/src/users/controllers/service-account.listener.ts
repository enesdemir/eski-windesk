import { HttpService } from '@nestjs/axios';
import {  Controller, Inject, UseFilters } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventPattern, Payload } from '@nestjs/microservices';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { Unprotected } from 'nest-keycloak-connect';
import { ServiceAccountService } from '../services/service.account.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import * as jwt from 'jsonwebtoken';
import axios from 'axios';
import { UserService } from '../services/users.service';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('ServiceAccountListener')
@Unprotected()
export class ServiceAccountListener {
  constructor(
    private readonly configService: ConfigService,
    private readonly serviceAccount:ServiceAccountService,
    private readonly userService: UserService,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  @EventPattern('create-workspace-roles-for-service-user')
  async updateRolesToServiceAccountToken(@Payload() message) {
    const { workspaceId } = message;
    const data = [];
    data.push({name: `CreateMaintenance001_WorkSpace__${workspaceId}`},{name: `CreateSupport001_WorkSpace__${workspaceId}`});
     await this.serviceAccount.addRolesToUser(data);
  }



  @EventPattern('delete-workspace-roles-from-service-user')
  async deleteRolesFromServiceAccountToken(@Payload() message) {
    const { workspaceId } = message;
    const data = [];
    data.push({name: `CreateMaintenance001_WorkSpace__${workspaceId}`},{name: `CreateSupport001_WorkSpace__${workspaceId}`});
    await this.serviceAccount.deletingRole(data);
   
  }


  @EventPattern('update-user-roles-for-caching')
  async updateUserRolesForCaching(@Payload() message) {
    try {
      const { userId } = message;
      let token = await this.cacheManager.get(userId);
     let {azp} = jwt.decode(token as string) as { azp: string };

    const config = {
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    };


    const clientUrl = await this.keycloackUrlGenerator.clientsUrlV2(await this.configService.get('KEYCLOAK_REALM'),azp=='front' ? await this.configService.get('KEYCLOAK_CLIENT_ID'): azp);
    const client = await axios.get(clientUrl, config).then(response => response.data);
  
    const keycloakUrl = 
    process.env.KEYCLOAK_ADMIN_URL +
    process.env.KEYCLOAK_REALM +
    '/users/' +
    userId +
    '/role-mappings' +
    '/clients/' +
    client[0].id ;

    const response = await axios.get(keycloakUrl, config).then(response => response.data);
    const roles = response.map(role => (role.name));

    return roles;
  } catch (error) {
    throw error
  }}

  @EventPattern('create-update-workspace-request-types-of-user')
  async createUpdateUserWorkSpaceRequestType(@Payload() message) {
    try {
      const { _id, workSpaceInput, header } = message;
      await this.userService.gqlUpdateUserWorkSpaceRequestType(_id, workSpaceInput, header);
    }
    catch(error) {
      throw error;
    }
  }
}
