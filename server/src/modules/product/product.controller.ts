import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}

  @Get(':id')
  async getProduct(@Param('id') id: string) {
    return this.productService.findById(id);
  }

  @Get(':id/similar')
  async getSimilar(@Param('id') id: string, @Query('limit') limit = 10) {
    const product = await this.productService.findById(id);
    const embedding = product.embeddingStr ? JSON.parse(product.embeddingStr) : [];
    return this.productService.findSimilar(embedding, +limit);
  }

  @Post('batch')
  async getBatch(@Body() body: { ids: string[] }) {
    const products = await Promise.all(
      body.ids.map((id) => this.productService.findById(id).catch(() => null)),
    );
    return products.filter(Boolean);
  }

  @UseGuards(JwtAuthGuard)
  @Get('search/list')
  async search(
    @Query('keyword') keyword?: string,
    @Query('category') category?: string,
    @Query('brand') brand?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('platform') platform?: string,
    @Query('limit') limit = 20,
    @Query('offset') offset = 0,
  ) {
    return this.productService.searchProducts({
      keyword, category, brand,
      minPrice: minPrice ? +minPrice : undefined,
      maxPrice: maxPrice ? +maxPrice : undefined,
      platform, limit: +limit, offset: +offset,
    });
  }
}
