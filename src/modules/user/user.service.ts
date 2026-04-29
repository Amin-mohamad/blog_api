import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
  } from '@nestjs/common';
  import * as bcrypt from 'bcrypt';
import { UserRepository } from './user.repository';
import { Role } from 'generated/prisma/enums';
  
  @Injectable()
  export class UserService {
    constructor(private readonly userRepo: UserRepository) {}
  
    async registerUser(data: {
      email: string;
      password: string;
      fullName: string;
    }) {
      const existing = await this.userRepo.findByEmail(data.email);
      if (existing) {
        throw new ConflictException('Email already registered');
      }
  
      const hashed = await bcrypt.hash(data.password, 10);
  
      return this.userRepo.create({
        email: data.email,
        password: hashed,
        fullName: data.fullName,
        role: Role.USER,
      });
    }
  
    async validateCredentials(email: string, password: string) {
      const user = await this.userRepo.findByEmail(email);
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }
  
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
  
      return user;
    }
  
    async updateRefreshToken(userId: string, refreshToken: string) {
      const hash = await bcrypt.hash(refreshToken, 10);
      return this.userRepo.update(userId, { refreshTokenHash: hash });
    }
  
    async clearRefreshToken(userId: string) {
      return this.userRepo.clearRefreshToken(userId);
    }
  
    async getUserById(id: string) {
      return this.userRepo.findById(id);
    }

    async listUsers(currentUser: any, page = 1, limit = 10) {
      if (currentUser.role !== Role.ADMIN) {
        throw new ForbiddenException('Admins only');
      }
  
      return this.userRepo.findMany({
        skip: (page - 1) * limit,
        take: limit,
      });
    }
  
    async updateUserRole(currentUser: any, id: string, role: Role) {
      if (currentUser.role !== Role.ADMIN) {
        throw new ForbiddenException('Admins only');
      }
  
      const user = await this.userRepo.findById(id);
  
      if (!user) {
        throw new NotFoundException('User not found');
      }
  
      return this.userRepo.update(id, { role });
    }
  
    async deleteUser(currentUser: any, id: string) {
      if (currentUser.role !== Role.ADMIN) {
        throw new ForbiddenException('Admins only');
      }
  
      const user = await this.userRepo.findById(id);
  
      if (!user) {
        throw new NotFoundException('User not found');
      }
  
      return this.userRepo.delete(id);
    }
  }
  