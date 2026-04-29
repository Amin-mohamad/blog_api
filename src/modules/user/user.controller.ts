import {
    Controller,
    Get,
    Patch,
    Param,
    Query,
    Body,
    Delete,
    UseGuards,
  } from '@nestjs/common';

import { JwtAuthGuard } from 'src/core/guards/jwt-auth.guard';
import { RolesGuard } from 'src/core/guards/roles.guard';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { Role } from 'generated/prisma/enums';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserService } from './user.service';
  
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Controller('users')
  export class UserController {
    constructor(private readonly userService: UserService) {}
  
    @Get()
    list(
      @Query('page') page = 1,
      @Query('limit') limit = 10,
      @CurrentUser() user: any,
    ) {
      return this.userService.listUsers(user, +page, +limit);
    }
  
    @Patch(':id/role')
    updateRole(
      @Param('id') id: string,
      @Body('role') role: Role,
      @CurrentUser() user: any,
    ) {
      return this.userService.updateUserRole(user, id, role);
    }
  
    @Delete(':id')
    remove(
      @Param('id') id: string,
      @CurrentUser() user: any,
    ) {
      return this.userService.deleteUser(user, id);
    }
}
