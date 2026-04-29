import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { slugify } from '../../shared/utils/slugify';
import { QueryPostDto } from '../../shared/dto/post/query-post.dto';
import { CreatePostDto } from '../../shared/dto/post/create-post.dto';
import { UpdatePostDto } from '../../shared/dto/post/update-post.dto';
import { PostRepository } from './post.repository';

@Injectable()
export class PostService {
  constructor(private readonly postRepo: PostRepository) {}

  async create(userId: string, dto: CreatePostDto) {
    const slug = slugify(dto.title);
    return this.postRepo.create({
      ...dto,
      slug,
      authorId: userId,
    });
  }

  async getPublishedPosts(query: QueryPostDto) {
    return this.postRepo.findAllWithPagination(query, true);
  }

  async getPostBySlug(slug: string) {
    const post = await this.postRepo.findBySlug(slug);
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async updatePost(postId: string, user: any, dto: UpdatePostDto) {
    const post = await this.checkOwnership(postId, user);

    const updateData: any = { ...dto };
    if (dto.title) {
      updateData.slug = slugify(dto.title);
    }

    return this.postRepo.update(postId, updateData);
  }

  async deletePost(postId: string, user: any) {
    await this.checkOwnership(postId, user);
    return this.postRepo.delete(postId);
  }

  async findAll(query: any) {
    return this.postRepo.findAll(query);
  }

  async findBySlug(slug: string) {
    return this.postRepo.findBySlug(slug);
  }
  
  async publishPost(postId: string, published: boolean) {
    const post = await this.postRepo.findById(postId);
    if (!post) throw new NotFoundException();
    
    return this.postRepo.update(postId, { published });
  }


  private async checkOwnership(postId: string, user: any) {
    const post = await this.postRepo.findById(postId);
    if (!post) throw new NotFoundException('Post not found');

    const isOwner = post.authorId === user.sub;
    const isAdmin = user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You do not have permission to modify this post');
    }
    return post;
  }
}
