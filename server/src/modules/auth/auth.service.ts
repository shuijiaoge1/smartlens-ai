import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { User } from '../user/entities/user.entity';
import { LoginMethod } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async login(method: LoginMethod, params: { phone?: string; code?: string; wechatCode?: string; deviceId?: string }) {
    let user: User | null = null;

    switch (method) {
      case LoginMethod.GUEST:
        user = await this.guestLogin(params.deviceId);
        break;
      case LoginMethod.PHONE:
        user = await this.phoneLogin(params.phone!, params.code!);
        break;
      case LoginMethod.WECHAT:
        user = await this.wechatLogin(params.wechatCode!);
        break;
      default:
        throw new UnauthorizedException('不支持的登录方式');
    }

    return this.generateTokens(user);
  }

  private async guestLogin(deviceId?: string): Promise<User> {
    const nickname = `游客${uuid().slice(0, 6)}`;
    const user = this.userRepo.create({
      nickname,
      role: 'guest',
      credits: 5,
    });
    return this.userRepo.save(user);
  }

  private async phoneLogin(phone: string, code: string): Promise<User> {
    // In production: verify SMS code via 火山引擎 SMS or similar
    if (code !== '000000') {
      throw new UnauthorizedException('验证码错误');
    }

    let user = await this.userRepo.findOne({ where: { phone } });
    if (!user) {
      user = this.userRepo.create({ phone, nickname: phone.slice(-4), role: 'user', credits: 20 });
    }
    return this.userRepo.save(user);
  }

  private async wechatLogin(wechatCode: string): Promise<User> {
    // In production: exchange code for openid via WeChat API
    const mockOpenid = `wechat_${uuid().slice(0, 8)}`;
    let user = await this.userRepo.findOne({ where: { wechatOpenid: mockOpenid } });
    if (!user) {
      user = this.userRepo.create({
        wechatOpenid: mockOpenid,
        nickname: '微信用户',
        role: 'user',
        credits: 20,
      });
    }
    return this.userRepo.save(user);
  }

  private generateTokens(user: User) {
    const payload = { sub: user.id, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        role: user.role,
        credits: user.credits,
      },
    };
  }

  async getUserProfile(userId: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('用户不存在');
    return user;
  }
}
