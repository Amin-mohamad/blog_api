import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './core/config/configuration';
import { PrismaModule } from './core/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { PostModule } from './modules/post/post.module';
import { CommentModule } from './modules/comment/comment.module';
import { LoggerModule } from 'nestjs-pino';
import { envValidation } from './core/config/env.validation';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [  
    CacheModule.register({
      ttl: 5, 
      max: 100, 
    }),
    LoggerModule.forRoot({
    pinoHttp: {
      transport: {
        target: 'pino-pretty',
      },
    },
  }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema : envValidation
    }),
    ThrottlerModule.forRoot({
      //it can use on each controller and sample is:
      // provide: APP_GUARD,
      // useClass: ThrottlerGuard,
      throttlers :
      [{
          limit : 100 ,
          ttl : 60
      }]
    }),
    PrismaModule,
    AuthModule,
    PostModule,
    CommentModule,
    UserModule
  ],
})
export class AppModule {}
