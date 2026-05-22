import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../product/entities/product.entity';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { RecognitionModule } from '../recognition/recognition.module';
import { ProductModule } from '../product/product.module';
import { PriceModule } from '../price/price.module';
import { FilterModule } from '../filter/filter.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    RecognitionModule,
    ProductModule,
    PriceModule,
    FilterModule,
    UploadModule,
  ],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
