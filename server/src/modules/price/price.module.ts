import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PriceSnapshot } from './entities/price-snapshot.entity';
import { Product } from '../product/entities/product.entity';
import { PriceService } from './price.service';
import { PriceController } from './price.controller';
import { TaobaoFetcher } from './platforms/taobao.fetcher';
import { JdFetcher } from './platforms/jd.fetcher';
import { PddFetcher } from './platforms/pdd.fetcher';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [TypeOrmModule.forFeature([PriceSnapshot, Product]), ProductModule],
  controllers: [PriceController],
  providers: [PriceService, TaobaoFetcher, JdFetcher, PddFetcher],
  exports: [PriceService],
})
export class PriceModule {}
