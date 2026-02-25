import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class RealmInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    if (request?.user && Object.keys(request?.user).length > 0) {
      const realm = request.user.iss.split('realms/')[1];
      request.headers['realm'] = realm;
    }
    
    return next.handle();
  }
}