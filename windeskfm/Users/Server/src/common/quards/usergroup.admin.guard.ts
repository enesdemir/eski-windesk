
// guards/custom-access.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

//import { KeycloakTokenParsed } from 'keycloak-connect';


interface CustomKeycloakUser {
  preferred_username: string;
  email?: string;
  realm_access?: {
    roles: string[];
  };
  [key: string]: any;
}


@Injectable()
export class GroupAdminGuard implements CanActivate {
  constructor(private reflector: Reflector,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService  
  ) {}

 async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const user = request.user as CustomKeycloakUser;

     const clientId = this.configService.get('KEYCLOAK_CLIENT_ID');
    const roles = user?.resource_access[clientId]?.roles || [];
    let roleType = 0; // 0: none, 1: user_group_administrator, 2: group manager 3: both

    // 1. Eğer "user_group_administrator" rolü varsa erişim ver
    if (roles.includes('user_group_administrator')) {
      roleType = 1
    }
    // 2- En az bir grubun yöneticisi ise erişim ver
    else {
     const workSpaceUrl = await this.configService.get('WORKSPACE_URL');
      const groups =
       await this.httpService.get(workSpaceUrl+'/get/groups/i/manage', { Authorization: request.headers.authorization, userId:request.headers.userid });
      if (groups && groups.length > 0) {
         if (roleType === 1) {
          roleType = 3;
         }     
         else {
          roleType = 2;
         }
        }
     }
     if (roleType > 0) {
      request.customRoleType = roleType;
      return true
     }
     // Erişim reddedildi
    throw new UnauthorizedException('Erişim izniniz yok');
 }
}
