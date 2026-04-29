import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';

import { AppModule } from '../src/app.module';

describe('Auth (e2e)', () => {

  let app: INestApplication;

  beforeAll(async () => {

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/register (POST)', async () => {

    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'test@test.com',
        password: '123456',
        fullName: 'Test User',
      })
      .expect(201);

    expect(res.body.success).toBe(true);
  });
  
  it('/auth/login (POST)', async () => {

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@test.com',
        password: '123456',
      })
      .expect(200);
  
    expect(res.body.data.accessToken).toBeDefined();
  });
  
});
