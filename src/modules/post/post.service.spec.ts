import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

describe('PostService', () => {
  let service: PostService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        {
          provide: PrismaService,
          useValue: {
            post: {
              create: jest.fn(),
            },
          },
        },
        {
          provide: CACHE_MANAGER,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create a post', async () => {
    const dto = { title: 'Test', content: 'Hello' } as any;
    const userId = 'user-1';

    (prisma.post.create as jest.Mock).mockResolvedValue({
      id: 'post-1',
      title: dto.title,
      content: dto.content,
      published: false,
      authorId: userId,
      slug: 'test',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.create(dto, userId);
    expect(prisma.post.create).toHaveBeenCalled();
    expect(result.title).toBe(dto.title);
  });
});
