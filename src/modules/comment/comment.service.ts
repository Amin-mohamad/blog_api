import {
    ForbiddenException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  
  import { PrismaService } from '../../core/prisma/prisma.service';
  
  @Injectable()
  export class CommentService {
  
    constructor(private prisma: PrismaService) {}
  
    async create(postId: string, userId: string, content: string) {
  
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
        select: { id: true, published: true },
      });
  
      if (!post || !post.published) {
        throw new NotFoundException('Post not found');
      }
  
      return this.prisma.comment.create({
        data: {
          content,
          postId,
          authorId: userId,
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      });
    }
  
    async findByPost(postId: string) {
  
      const postExists = await this.prisma.post.findUnique({
        where: { id: postId },
        select: { id: true },
      });
  
      if (!postExists) {
        throw new NotFoundException('Post not found');
      }
  
      return this.prisma.comment.findMany({
        where: {
          postId,
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }
  
    async delete(commentId: string, user: any) {
  
      const comment = await this.prisma.comment.findUnique({
        where: { id: commentId },
      });
  
      if (!comment) {
        throw new NotFoundException('Comment not found');
      }
  
      if (comment.authorId !== user.sub && user.role !== 'ADMIN') {
        throw new ForbiddenException();
      }
  
      return this.prisma.comment.delete({
        where: { id: commentId },
      });
    }
  }
  