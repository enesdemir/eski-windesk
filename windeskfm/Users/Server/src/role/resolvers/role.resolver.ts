import {  Resolver, Context,  Query } from '@nestjs/graphql';
import { Role } from 'src/graphql/gql-types';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { RoleService } from '../services/role.service';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Role')
export class RoleResolver {
  constructor(private readonly roleService: RoleService) {}
  @Roles({ roles: [SubRoles.ReadUser] })
  @Query('FindAll')
  @NoCache()
  async findAll(@Context() context): Promise<Role[]> {
    const header = context.req.headers;
    return await this.roleService.findAll( header);
  }



}
