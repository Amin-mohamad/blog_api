import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
  } from '@nestjs/common';
  
  import { map } from 'rxjs/operators';
  
  @Injectable()
  export class ResponseInterceptor implements NestInterceptor {
  // Add Items When Response Return
    intercept(context: ExecutionContext, next: CallHandler) {
  
      return next.handle().pipe(
        map((data) => ({
          success: true,
          data,
          timestamp: new Date().toISOString(),
        })),
      );
    }
  }
  