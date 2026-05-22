import { Controller, Get, Patch, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: { id: string }) {
    return this.userService.findById(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(
    @CurrentUser() user: { id: string },
    @Body() body: { nickname?: string; avatarUrl?: string },
  ) {
    return this.userService.updateProfile(user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/favorites')
  async getFavorites(@CurrentUser() user: { id: string }) {
    return this.userService.getFavorites(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/favorites/:productId')
  async addFavorite(
    @CurrentUser() user: { id: string },
    @Param('productId') productId: string,
  ) {
    await this.userService.addFavorite(user.id, productId);
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('me/favorites/:productId')
  async removeFavorite(
    @CurrentUser() user: { id: string },
    @Param('productId') productId: string,
  ) {
    await this.userService.removeFavorite(user.id, productId);
    return { success: true };
  }
}
