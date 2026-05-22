import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IPlatformFetcher, PlatformSearchResult, PriceInfo } from './platform.interface';

@Injectable()
export class TaobaoFetcher implements IPlatformFetcher {
  readonly platform = 'taobao';
  private appKey: string;
  private appSecret: string;
  private adzoneId: string;

  constructor(private config: ConfigService) {
    this.appKey = this.config.get('taobao.appKey') || '';
    this.appSecret = this.config.get('taobao.appSecret') || '';
    this.adzoneId = this.config.get('taobao.adzoneId') || '';
  }

  async searchByAttributes(attrs: { keyword: string; category?: string; brand?: string }): Promise<PlatformSearchResult[]> {
    // In production: call 淘宝联盟 taobao.tbk.dg.material.optional
    if (this.appKey) {
      try {
        // const results = await this.callTaobaoApi(attrs);
        // return this.mapTaobaoResults(results);
      } catch (err) {
        console.warn('[TaobaoFetcher] API call failed, using mock:', err.message);
      }
    }
    return this.mockSearch(attrs);
  }

  async getPrice(_externalId: string): Promise<PriceInfo> {
    return {
      price: 299.00,
      originalPrice: 499.00,
      couponAmount: 50,
      shippingFee: 0,
      inStock: true,
    };
  }

  async getAffiliateUrl(externalId: string): Promise<string> {
    return `https://s.click.taobao.com/t?e=mock_${externalId}`;
  }

  private mockSearch(attrs: { keyword: string; brand?: string }): PlatformSearchResult[] {
    const keyword = attrs.keyword || attrs.brand || '商品';
    return [
      {
        externalId: `tb_mock_${Date.now()}_1`,
        title: `${attrs.brand || ''}正品${keyword} 旗舰店直营`,
        price: 299.00 + Math.floor(Math.random() * 100),
        originalPrice: 499.00,
        imageUrl: 'https://img.alicdn.com/placeholder/product1.jpg',
        shopName: '天猫旗舰店',
        shopType: 'flagship',
        salesVolume: 15000,
        productUrl: 'https://detail.tmall.com/item.htm?id=mock1',
        affiliateUrl: 'https://s.click.taobao.com/t?e=mock1',
        couponAmount: 50,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.8,
      },
      {
        externalId: `tb_mock_${Date.now()}_2`,
        title: `${keyword} 同款热卖 顺丰包邮`,
        price: 259.00 + Math.floor(Math.random() * 80),
        originalPrice: 399.00,
        imageUrl: 'https://img.alicdn.com/placeholder/product2.jpg',
        shopName: '数码优选店',
        shopType: 'regular',
        salesVolume: 8200,
        productUrl: 'https://item.taobao.com/item.htm?id=mock2',
        affiliateUrl: 'https://s.click.taobao.com/t?e=mock2',
        couponAmount: 30,
        shippingFee: 0,
        inStock: true,
        sellerRating: 4.6,
      },
      {
        externalId: `tb_mock_${Date.now()}_3`,
        title: `超值${keyword} 性价比之选`,
        price: 199.00 + Math.floor(Math.random() * 60),
        originalPrice: 299.00,
        imageUrl: 'https://img.alicdn.com/placeholder/product3.jpg',
        shopName: '好货严选',
        shopType: 'regular',
        salesVolume: 3200,
        productUrl: 'https://item.taobao.com/item.htm?id=mock3',
        affiliateUrl: 'https://s.click.taobao.com/t?e=mock3',
        couponAmount: 20,
        shippingFee: 8,
        inStock: true,
        sellerRating: 4.5,
      },
    ];
  }
}
