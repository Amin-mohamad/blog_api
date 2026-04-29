import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { Prisma } from 'generated/prisma/client';
import { QueryPostDto } from 'src/shared/dto/post/query-post.dto';


@Injectable()
export class PostRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async create(data: Prisma.PostUncheckedCreateInput) {
    return this.prisma.post.create({ data });
  }

  async findById(id: string) {
    return this.prisma.post.findUnique({ where: { id } });
  }
  
  async findAll(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
  
    const skip = (page - 1) * limit;
  
    return this.prisma.post.findMany({
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, fullName: true } },
        comments: {
          include: { author: { select: { id: true, fullName: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async findAllWithPagination(query: QueryPostDto, publishedOnly = true) {
    const { page = 1, limit = 10, search = '' } = query;
    const cacheKey = `posts:${publishedOnly}:${page}:${limit}:${search}`;

    // 1. Check Cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    // 2. Build Query
    const where: Prisma.PostWhereInput = {
      ...(publishedOnly && { published: true }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    // 3. Execute Transaction
    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, fullName: true } } },
      }),
      this.prisma.post.count({ where }),
    ]);

    const result = {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    // 4. Save to Cache (10 seconds)
    await this.cacheManager.set(cacheKey, result, 10000);
    return result;
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    return this.prisma.post.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }
}
