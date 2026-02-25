import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

@Injectable()
export class KeycloakRolesAndGuard implements CanActivate {
  constructor(private reflector: Reflector, private configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<string[]>('customRoles', context.getHandler());
    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const clientId = this.configService.get('KEYCLOAK_CLIENT_ID'); 

    // Ensure user has all required roles (AND condition)
    const hasAllRoles = requiredRoles.every(role => user?.resource_access[clientId]?.roles?.includes(role));

    if (!hasAllRoles) {
      throw new UnauthorizedException('Insufficient roles');
    }

    return true;
  }
}

@Injectable()
export class KeycloakRolesOrGuard implements CanActivate {
  constructor(private reflector: Reflector, private configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Get the roles required for this route
    const requiredRoles = this.reflector.get<string[]>('customRoles', context.getHandler());
    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles required
    }

    // Extract user information from the request
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const clientId = this.configService.get('KEYCLOAK_CLIENT_ID'); 

    // Check if user has at least one of the required roles (OR condition)
    const hasAtLeastOneRole = requiredRoles.some(role => user?.resource_access[clientId]?.roles?.includes(role));

    if (!hasAtLeastOneRole) {
      throw new UnauthorizedException('Insufficient roles');
    }

    return true;
  }
}