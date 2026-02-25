import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class RealmInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isHttp = context.getType() === 'http';
    let httpContext, gqlContext;
    let request, response;

    if (isHttp) {
      httpContext = context.switchToHttp();
      request = httpContext.getRequest();
      response = httpContext.getResponse();
    } else {
      gqlContext = GqlExecutionContext.create(context);
      request = gqlContext.getContext().req;
      response = gqlContext.getContext().res;
    }
    
    if (request?.user && Object.keys(request?.user).length > 0) {
      const realm = request.user.iss.split('realms/')[1];
      request.headers['realm'] = realm;
    }
    if (request.headers?.language) {
          request.headers['language'] = request.headers['language'].toLowerCase();
        } else {
          request.headers['language'] = 'en';
        }
    
        if (request.user && Object.keys(request.user).length > 0) {
          const realm = request.user.iss.split('realms/')[1];
          request.headers['realm'] = realm;
        }
    
        //key and realm cannot updated
    return next.handle();
  }
}