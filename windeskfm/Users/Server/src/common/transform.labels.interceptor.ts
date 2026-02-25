import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class TransforLabelsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<string> {
    const isHttp = context.getType() === 'http';
    let httpContext, gqlContext;
    let request;

    if (isHttp) {
      httpContext = context.switchToHttp();
      request = httpContext.getRequest();
    } else {
      gqlContext = GqlExecutionContext.create(context);
      request = gqlContext.getContext().req;
    }

    const query = request.query;
    const keys = Object.keys(query);

    for (let index = 0; index < keys.length; index++) {
      if (keys[index].startsWith('label')) {
        let labelArray = [];
        if (typeof query[keys[index]] === 'string') {
          labelArray.push(query[keys[index]]);
          query[keys[index]] = labelArray;
        } else {
          labelArray = query[keys[index]];
        }
      }
    }

    return next.handle();
  }
}
