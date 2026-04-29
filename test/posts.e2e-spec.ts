import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';

import { AppModule } from '../src/app.module';

describe('Post (e2e)', () => {

  let app: INestApplication;

  beforeAll(async () => {

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/posts (POST) protected', async () => {

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@test.com',
        password: '123456',
      });
  
    const token = login.body.data.accessToken;
  
    const res = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'E2E Test Post',
        content: 'Hello world',
      })
      .expect(201);
  
    expect(res.body.data.title).toBe('E2E Test Post');
  });
  
});
