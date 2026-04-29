import { Module } from '@nestjs/common';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { PostRepository } from './post.repository';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports:[CacheModule.register()],
  controllers: [PostController],
  providers: [PostService,PostRepository]
})
export class PostModule {}
