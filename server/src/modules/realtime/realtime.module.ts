import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RealtimeGateway } from './realtime.gateway';
import { WsAuthGuard } from './ws-auth.guard';
import { FilterModule } from '../filter/filter.module';
import { PriceModule } from '../price/price.module';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('jwt.secret'),
        signOptions: { expiresIn: config.get('jwt.expiresIn') },
      }),
    }),
    FilterModule,
    PriceModule,
    ProductModule,
  ],
  providers: [RealtimeGateway, WsAuthGuard],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
