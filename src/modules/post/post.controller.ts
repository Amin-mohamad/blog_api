import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
  } from '@nestjs/common';
  
  import { PostService } from './post.service';
  import { JwtAuthGuard } from '../../core/guards/jwt-auth.guard';
  import { Roles } from '../../shared/decorators/roles.decorator';
  import { RolesGuard } from '../../core/guards/roles.guard';
  import { ApiTags } from '@nestjs/swagger';
import { Prisma } from 'generated/prisma/client';
import { CreatePostDto } from 'src/shared/dto/post/create-post.dto';

  @ApiTags('')
  @Controller('posts')
  export class PostController {
  
    constructor(private postService: PostService) {}
  
    @UseGuards(JwtAuthGuard)
    @Post()
    //برای آمدن پارامتر ها در swagger باید از dto استفاده شود
    create(@Req() req, @Body() body: CreatePostDto) {
      return this.postService.create(
        req.user.sub,
        body,
      );
    }
  
    @Get()
    findAll(@Query() query) {
      return this.postService.findAll(query);
    }
  
    @Get(':slug')
    findOne(@Param('slug') slug: string) {
      return this.postService.findBySlug(slug);
    }
  
    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    update(@Param('id') id: string, @Req() req, @Body() body) {
      return this.postService.updatePost(id, req.user, body);
    }
  
    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    remove(@Param('id') id: string, @Req() req) {
      return this.postService.deletePost(id, req.user);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id/publish')
    publish(
      @Param('id') id: string,
      @Body('published') published: boolean,
    ) {
      return this.postService.publishPost(id, published);
    }
  }
  