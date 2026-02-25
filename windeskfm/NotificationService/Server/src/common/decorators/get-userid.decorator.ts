import { CallHandler, ExecutionContext, ForbiddenException, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class GetUserIdInterceptor implements NestInterceptor {
  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    if (!request.headers.authorization) {
      throw new ForbiddenException('You do not have permission to access this resource');
    }

    try {
      const token = request.headers.authorization.split(' ')[1];
      const decodedToken = jwt.decode(token) as { sub: string };
      if (decodedToken && decodedToken.sub) {
        request.headers.userId = decodedToken.sub;
      } else {
        throw new ForbiddenException('Invalid token');
      }
    } catch (error) {
      throw new ForbiddenException('UnExpected Error on GetUserIdInterceptor');
    }

    return next.handle();
  }
}
