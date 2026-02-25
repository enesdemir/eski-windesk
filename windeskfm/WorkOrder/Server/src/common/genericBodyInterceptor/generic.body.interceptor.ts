import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface BodyModifier {
  modify(body: any): any;
}

@Injectable()
export class GenericBodyInterceptor implements NestInterceptor {
  constructor(private readonly modifiers: BodyModifier[]) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    let request = context.switchToHttp().getRequest();
    if (!request) {
      const ctx = GqlExecutionContext.create(context);
      request = ctx.getContext().req;
    }

    console.log('Request Body:', request.body);

    // Tüm BodyModifier’ları sırayla uygula
    if (request.body) {
      this.modifiers.forEach((modifier) => {
        request.body = modifier.modify(request.body);
      });
    }

    return next.handle().pipe(map((data) => data));
  }
}
