import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Req,
    UseGuards,
  } from '@nestjs/common';
  
  import { CommentService } from './comment.service';
  import { JwtAuthGuard } from '../../core/guards/jwt-auth.guard';
  import { CreateCommentDto } from '../../shared/dto/comment/create-comment.dto';
  
  @Controller()
  export class CommentController {
  
    constructor(private commentService: CommentService) {}
  
    @UseGuards(JwtAuthGuard)
    @Post('posts/:postId/comments')
    create(
      @Param('postId') postId: string,
      @Body() dto: CreateCommentDto,
      @Req() req,
    ) {
      return this.commentService.create(
        postId,
        req.user.sub,
        dto.content,
      );
    }
  
    @Get('posts/:postId/comments')
    findByPost(@Param('postId') postId: string) {
      return this.commentService.findByPost(postId);
    }
  
    @UseGuards(JwtAuthGuard)
    @Delete('comments/:id')
    remove(@Param('id') id: string, @Req() req) {
      return this.commentService.delete(id, req.user);
    }
  }
  