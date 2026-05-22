import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IPlatformFetcher, PlatformSearchResult, PriceInfo } from './platform.interface';

@Injectable()
export class PddFetcher implements IPlatformFetcher {
  readonly platform = 'pdd';
  private clientId: string;
  private clientSecret: string;

  constructor(private config: ConfigService) {
    this.clientId = this.config.get('pdd.clientId') || '';
    this.clientSecret = this.config.get('pdd.clientSecret') || '';
  }

  async searchByAttributes(attrs: { keyword: string; category?: string; brand?: string }): Promise<PlatformSearchResult[]> {
    if (this.clientId) {
      try {
        // const results = await this.callPddApi(attrs);
        // return this.mapPddResults(results);
      } catch (err) {
        console.warn('[PddFetcher] API call failed, using mock:', err.message);
      }
    }
    return this.mockSearch(attrs);
  }

  async getPrice(_externalId: string): Promise<PriceInfo> {
    return {
      price: 249.00,
      originalPrice: 399.00,
      couponAmount: 100,
      shippingFee: 0,
      inStock: true,
    };
  }

  async getAffiliateUrl(externalId: string): Promise<string> {
    return `https://p.pinduoduo.com/mock_${externalId}`;
  }

  private mockSearch(attrs: { keyword: string; brand?: string }): PlatformSearchResult[] {
    const keyword = attrs.keyword || attrs.brand || '商品';
    return [
      {
        externalId: `pdd_mock_${Date.now()}_1`,
        title: `${keyword} 百亿补贴 超值好货`,
        price: 249.00 + Math.floor(Math.random() * 70),
        originalPrice: 399.00,
        imageUrl: 'https://img.pddpic.com/placeholder/product1.jpg',
        shopName: '品牌好货',
        shopType: 'regular',
        salesVolume: 100000,
        productUrl: 'https://mobile.yangkeduo.com/goods.html?mock1',
        affiliateUrl: 'https://p.pinduoduo.com/mock1',
        couponAmount: 100,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.3,
      },
      {
        externalId: `pdd_mock_${Date.now()}_2`,
        title: `${attrs.brand || ''}${keyword} 限时秒杀`,
        price: 189.00 + Math.floor(Math.random() * 50),
        originalPrice: 299.00,
        imageUrl: 'https://img.pddpic.com/placeholder/product2.jpg',
        shopName: '精品优选',
        shopType: 'regular',
        salesVolume: 50000,
        productUrl: 'https://mobile.yangkeduo.com/goods.html?mock2',
        affiliateUrl: 'https://p.pinduoduo.com/mock2',
        couponAmount: 80,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.2,
      },
    ];
  }
}
