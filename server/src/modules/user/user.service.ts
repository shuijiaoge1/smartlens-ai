import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async updateProfile(id: string, data: { nickname?: string; avatarUrl?: string }): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, data);
    return this.userRepo.save(user);
  }

  async addFavorite(userId: string, productId: string): Promise<void> {
    // In production, use a favorites entity/repo
    const user = await this.findById(userId);
    const favorites = (user as any).favorites || [];
    if (!favorites.includes(productId)) {
      favorites.push(productId);
      (user as any).favorites = favorites;
      await this.userRepo.save(user);
    }
  }

  async getFavorites(userId: string): Promise<string[]> {
    const user = await this.findById(userId);
    return (user as any).favorites || [];
  }

  async removeFavorite(userId: string, productId: string): Promise<void> {
    const user = await this.findById(userId);
    const favorites = ((user as any).favorites || []).filter((id: string) => id !== productId);
    (user as any).favorites = favorites;
    await this.userRepo.save(user);
  }
}
