import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { PriceService } from './price.service';
import { ProductService } from '../product/product.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('prices')
export class PriceController {
  constructor(
    private priceService: PriceService,
    private productService: ProductService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('compare')
  async compare(@Body() body: { productId: string }) {
    const product = await this.productService.findById(body.productId);
    return this.priceService.comparePrices(product);
  }

  @Get('history/:productId')
  async getHistory(
    @Param('productId') productId: string,
    @Query('days') days = 90,
    @Query('platform') platform?: string,
  ) {
    return this.priceService.getPriceHistory(productId, +days);
  }

  @UseGuards(JwtAuthGuard)
  @Post('refresh/:productId')
  async refresh(@Param('productId') productId: string) {
    const product = await this.productService.findById(productId);
    const comparison = await this.priceService.comparePrices(product);
    await this.priceService.savePriceSnapshots(productId, comparison.platforms);
    return comparison;
  }
}
