import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IPlatformFetcher, PlatformSearchResult, PriceInfo } from './platform.interface';

@Injectable()
export class JdFetcher implements IPlatformFetcher {
  readonly platform = 'jd';
  private appKey: string;
  private appSecret: string;

  constructor(private config: ConfigService) {
    this.appKey = this.config.get('jd.appKey') || '';
    this.appSecret = this.config.get('jd.appSecret') || '';
  }

  async searchByAttributes(attrs: { keyword: string; category?: string; brand?: string }): Promise<PlatformSearchResult[]> {
    if (this.appKey) {
      try {
        // const results = await this.callJdApi(attrs);
        // return this.mapJdResults(results);
      } catch (err) {
        console.warn('[JdFetcher] API call failed, using mock:', err.message);
      }
    }
    return this.mockSearch(attrs);
  }

  async getPrice(_externalId: string): Promise<PriceInfo> {
    return {
      price: 319.00,
      originalPrice: 499.00,
      couponAmount: 0,
      shippingFee: 0,
      inStock: true,
    };
  }

  async getAffiliateUrl(externalId: string): Promise<string> {
    return `https://union-click.jd.com/jdc?e=mock_${externalId}`;
  }

  private mockSearch(attrs: { keyword: string; brand?: string }): PlatformSearchResult[] {
    const keyword = attrs.keyword || attrs.brand || '商品';
    return [
      {
        externalId: `jd_mock_${Date.now()}_1`,
        title: `${attrs.brand || ''}${keyword} 京东自营 品质保证`,
        price: 319.00 + Math.floor(Math.random() * 120),
        originalPrice: 499.00,
        imageUrl: 'https://img14.360buyimg.com/placeholder/product1.jpg',
        shopName: '京东自营',
        shopType: 'self_operated',
        salesVolume: 25000,
        productUrl: 'https://item.jd.com/mock1.html',
        affiliateUrl: 'https://union-click.jd.com/jdc?e=mock1',
        couponAmount: 0,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.9,
      },
      {
        externalId: `jd_mock_${Date.now()}_2`,
        title: `${keyword} 品牌授权专卖店`,
        price: 289.00 + Math.floor(Math.random() * 100),
        originalPrice: 459.00,
        imageUrl: 'https://img14.360buyimg.com/placeholder/product2.jpg',
        shopName: '品牌专卖店',
        shopType: 'flagship',
        salesVolume: 12000,
        productUrl: 'https://item.jd.com/mock2.html',
        affiliateUrl: 'https://union-click.jd.com/jdc?e=mock2',
        couponAmount: 40,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.7,
      },
    ];
  }
}
