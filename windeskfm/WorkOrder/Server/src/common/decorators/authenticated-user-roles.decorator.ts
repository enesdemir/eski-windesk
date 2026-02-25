import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import * as jwt from 'jsonwebtoken';

export const AuthenticatedUserRoles = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.getType() === 'http' 
      ? ctx.switchToHttp().getRequest() 
      : GqlExecutionContext.create(ctx).getContext().req;

    const authorization = request.headers.authorization;

    if (authorization) {
      const tokenPayload:any = jwt.decode(authorization.split(' ')[1]);
      const userRoles = {realm_roles: tokenPayload?.realm_access?.roles || [], resource_roles: tokenPayload?.resource_access || {}};
      return userRoles;
    }

    return [];
  },
);
