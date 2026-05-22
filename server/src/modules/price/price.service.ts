import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PriceSnapshot } from './entities/price-snapshot.entity';
import { TaobaoFetcher } from './platforms/taobao.fetcher';
import { JdFetcher } from './platforms/jd.fetcher';
import { PddFetcher } from './platforms/pdd.fetcher';
import { IPlatformFetcher, PlatformSearchResult } from './platforms/platform.interface';
import { Product } from '../product/entities/product.entity';

export interface PlatformPrice {
  platform: string;
  platformName: string;
  price: number;
  originalPrice: number | null;
  couponAmount: number;
  shippingFee: number;
  inStock: boolean;
  shopName: string;
  shopType: string;
  salesVolume: number;
  sellerRating: number;
  productUrl: string;
  affiliateUrl: string;
  imageUrl?: string;
  title?: string;
}

export interface PriceComparisonResult {
  productId: string;
  platforms: PlatformPrice[];
  lowestPrice: PlatformPrice | null;
  priceRange: { min: number; max: number };
}

export interface PriceHistory {
  snapshots: { date: string; price: number; platform: string }[];
  stats: {
    min: number;
    max: number;
    avg: number;
    current: number;
    trend: 'up' | 'down' | 'stable';
  };
}

@Injectable()
export class PriceService {
  private fetchers: Map<string, IPlatformFetcher> = new Map();
  private platformNames: Record<string, string> = {
    taobao: '淘宝',
    jd: '京东',
    pdd: '拼多多',
  };

  constructor(
    @InjectRepository(PriceSnapshot)
    private priceSnapshotRepo: Repository<PriceSnapshot>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    taobaoFetcher: TaobaoFetcher,
    jdFetcher: JdFetcher,
    pddFetcher: PddFetcher,
  ) {
    this.fetchers.set('taobao', taobaoFetcher);
    this.fetchers.set('jd', jdFetcher);
    this.fetchers.set('pdd', pddFetcher);
  }

  /**
   * Compare prices across all platforms for a given product
   */
  async comparePrices(product: Product): Promise<PriceComparisonResult> {
    const keyword = `${product.brand || ''} ${product.title || ''}`.trim();
    const attrs = {
      keyword,
      category: product.category || undefined,
      brand: product.brand || undefined,
    };

    // Fetch from all platforms in parallel
    const platformResults = await Promise.allSettled(
      Array.from(this.fetchers.entries()).map(async ([platform, fetcher]) => {
        try {
          const results = await fetcher.searchByAttributes(attrs);
          return { platform, results };
        } catch {
          return { platform, results: [] };
        }
      }),
    );

    const platforms: PlatformPrice[] = [];

    for (const result of platformResults) {
      if (result.status === 'fulfilled') {
        for (const item of result.value.results) {
          platforms.push({
            platform: result.value.platform,
            platformName: this.platformNames[result.value.platform] || result.value.platform,
            price: item.price,
            originalPrice: item.originalPrice,
            couponAmount: item.couponAmount,
            shippingFee: item.shippingFee,
            inStock: item.inStock,
            shopName: item.shopName,
            shopType: item.shopType,
            salesVolume: item.salesVolume,
            sellerRating: item.sellerRating,
            productUrl: item.productUrl,
            affiliateUrl: item.affiliateUrl,
            imageUrl: item.imageUrl,
            title: item.title,
          });
        }
      }
    }

    // Sort by effective price (price - coupon)
    platforms.sort((a, b) => (a.price - a.couponAmount) - (b.price - b.couponAmount));

    const prices = platforms.map((p) => p.price - p.couponAmount);

    return {
      productId: product.id,
      platforms,
      lowestPrice: platforms[0] || null,
      priceRange: {
        min: Math.min(...prices, Infinity),
        max: Math.max(...prices, 0),
      },
    };
  }

  /**
   * Save price snapshots from platform search results
   */
  async savePriceSnapshots(productId: string, platformPrices: PlatformPrice[]): Promise<void> {
    const now = new Date();
    const snapshots: PriceSnapshot[] = platformPrices.map((p) =>
      this.priceSnapshotRepo.create({
        productId,
        platform: p.platform,
        price: p.price,
        originalPrice: p.originalPrice,
        couponAmount: p.couponAmount,
        shippingFee: p.shippingFee,
        inStock: p.inStock,
        sellerName: p.shopName,
        sellerRating: p.sellerRating,
        shopType: p.shopType,
        salesVolume: p.salesVolume,
        productUrl: p.productUrl,
        affiliateUrl: p.affiliateUrl,
        snapshotAt: now,
      }),
    );
    await this.priceSnapshotRepo.save(snapshots);
  }

  /**
   * Get price history for a product
   */
  async getPriceHistory(productId: string, days = 90): Promise<PriceHistory> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const snapshots = await this.priceSnapshotRepo
      .createQueryBuilder('ps')
      .select('DATE(ps.snapshot_at)', 'date')
      .addSelect('ps.platform', 'platform')
      .addSelect('MIN(ps.price - ps.coupon_amount)', 'price')
      .where('ps.product_id = :productId', { productId })
      .andWhere('ps.snapshot_at >= :cutoff', { cutoff: cutoff.toISOString() })
      .groupBy('DATE(ps.snapshot_at)')
      .addGroupBy('ps.platform')
      .orderBy('date', 'ASC')
      .getRawMany();

    const prices = snapshots.map((s) => parseFloat(s.price));
    const current = prices.length > 0 ? prices[prices.length - 1] : 0;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (prices.length >= 2) {
      const first = prices[0];
      const last = prices[prices.length - 1];
      const change = (last - first) / (first || 1);
      trend = change > 0.05 ? 'up' : change < -0.05 ? 'down' : 'stable';
    }

    return {
      snapshots: snapshots.map((s) => ({
        date: s.date,
        price: parseFloat(s.price),
        platform: s.platform,
      })),
      stats: {
        min: Math.min(...prices, Infinity),
        max: Math.max(...prices, 0),
        avg: prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0,
        current,
        trend,
      },
    };
  }

  /**
   * Save a matched product from platform search results
   */
  async saveMatchedProduct(result: PlatformSearchResult, platform: string): Promise<Product> {
    const product = this.productRepo.create({
      source: platform,
      externalId: result.externalId,
      platformUrl: result.productUrl,
      title: result.title,
      imageUrls: [result.imageUrl],
      thumbnailUrl: result.imageUrl,
      attributes: {
        shopName: result.shopName,
        shopType: result.shopType,
        salesVolume: result.salesVolume,
      },
    });
    return this.productRepo.save(product);
  }
}
