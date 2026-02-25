import { applyDecorators, CallHandler, ExecutionContext, ForbiddenException, Inject, Injectable, NestInterceptor, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import axios from 'axios';
import { Observable } from 'rxjs';

import * as jwt from 'jsonwebtoken';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

import { ConfigService } from '@nestjs/config';
import { KeycloackUrlGenerator } from '../class/keyloack.url.generator';
interface RoleInterface {
  key:string;
  containerKey?:string;
}

// Custom class decorator to fetch roles, cache them to Redis, and apply role-based authorization
export const RoleChecking = (...roles: RoleInterface[]) => applyDecorators(SetMetadata('roleNames', roles));


@Injectable()
export class CustomRoleInterceptor implements NestInterceptor {
  constructor( @Inject(CACHE_MANAGER) private cacheManager: Cache,private reflector: Reflector,  private  keycloackUrlGenerator: KeycloackUrlGenerator,private  configService: ConfigService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    let roles = this.reflector.get<RoleInterface[]>('roleNames', context.getHandler());

    if (!roles) {
      return next.handle();
    }else {
      const request = context.switchToHttp().getRequest();
     const {azp,sub} = jwt.decode(request.headers.authorization.split(' ')[1]) as { azp: string, sub: string };
      const userId = sub
      const wsId = request.headers['workspaceid']; 

      let roleNames= roles.map(role =>{
        if(role.hasOwnProperty('containerKey')) return `${role?.key}_${role?.containerKey}_${wsId}`;
        else return role.key;
      })

       const cachedRoles = await this.cacheManager.get(userId);

      if (cachedRoles) {
        // Use cached roles
        if (this.checkPermissions(cachedRoles, roleNames)) {
          return next.handle();
        } else {
          throw new ForbiddenException('You do not have permission to access this resource');
        }
      } else {
        // Fetch roles from database or other source
        const fetchedRoles = await this.fetchRoles(userId,request.headers['authorization']);
  
        // Cache fetched roles to Redis
        await this.cacheManager.set(userId, JSON.stringify(fetchedRoles),300);
  
        if (this.checkPermissions(fetchedRoles, roleNames)) {
          return next.handle();
        } else {
          throw new ForbiddenException('You do not have permission to access this resource');
        }
      }
    }
  
  }

  private checkPermissions(userRoles: string[] | any, requiredRoles: string[] |any): boolean {
    return requiredRoles.every(role => userRoles.includes(role));
  }

  private async fetchRoles(userId: string,authorization?:string): Promise<string[]> {
    try {
        let decodedToken;
        if (authorization) decodedToken = jwt.decode(authorization.split(' ')[1]);
      const config = {
        headers: {
          'content-type': 'application/json',
          Authorization: authorization,
        },
      };


      const clientUrl = await this.keycloackUrlGenerator.clientsUrlV2(await this.configService.get('KEYCLOAK_REALM'),decodedToken?.azp=='front' ? await this.configService.get('KEYCLOAK_CLIENT_ID'): decodedToken?.azp);
      const client = await axios.get(clientUrl, config).then(response => response.data);
    
      const keycloakUrl = 
      await this.configService.get('KEYCLOAK_ADMIN_URL') +
      await this.configService.get('KEYCLOAK_REALM') +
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
    }
  
  }
}