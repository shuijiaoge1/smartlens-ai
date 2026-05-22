import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient();
    const token = client.handshake.auth?.token || client.handshake.query?.token;

    if (!token) {
      // Allow anonymous connections with limited access
      (client as any).user = { id: 'anonymous', role: 'guest' };
      return true;
    }

    try {
      const payload = this.jwtService.verify(token);
      (client as any).user = { id: payload.sub, role: payload.role };
      return true;
    } catch {
      (client as any).user = { id: 'anonymous', role: 'guest' };
      return true;
    }
  }
}
