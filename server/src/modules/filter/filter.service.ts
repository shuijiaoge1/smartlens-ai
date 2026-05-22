import { Injectable } from '@nestjs/common';
import { VolcanoArkClient } from '../recognition/volcano-ark.client';

export interface StructuredFilter {
  priceMin?: number;
  priceMax?: number;
  platform?: string;
  shopType?: string;
  brand?: string;
  color?: string;
  sortBy?: string;
  freeShipping?: boolean;
  hasCoupon?: boolean;
  keywords?: string[];
}

@Injectable()
export class FilterService {
  constructor(private arkClient: VolcanoArkClient) {}

  /**
   * Parse NL text into structured filters
   */
  async parseFilter(userText: string): Promise<StructuredFilter> {
    const raw = await this.arkClient.parseFilter(userText);
    return this.normalizeKeys(raw);
  }

  /** Convert snake_case filter keys to camelCase */
  private normalizeKeys(raw: Record<string, any>): StructuredFilter {
    const keyMap: Record<string, string> = {
      price_min: 'priceMin',
      price_max: 'priceMax',
      shop_type: 'shopType',
      sort_by: 'sortBy',
      free_shipping: 'freeShipping',
      has_coupon: 'hasCoupon',
    };
    const result: Record<string, any> = {};
    for (const [k, v] of Object.entries(raw)) {
      const mapped = keyMap[k] || k;
      result[mapped] = v;
    }
    return result as StructuredFilter;
  }

  /**
   * Apply structured filter to a list of products
   * Returns filtered and sorted products
   */
  applyFilters<T extends Record<string, any>>(items: T[], filter: StructuredFilter): T[] {
    let result = [...items];

    if (filter.priceMin != null) {
      result = result.filter((item) => {
        const price = item.price || item.effectivePrice || 0;
        return price >= filter.priceMin!;
      });
    }

    if (filter.priceMax != null) {
      result = result.filter((item) => {
        const price = item.price || item.effectivePrice || 0;
        return price <= filter.priceMax!;
      });
    }

    if (filter.platform) {
      result = result.filter((item) => item.platform === filter.platform);
    }

    if (filter.shopType) {
      result = result.filter((item) => {
        if (filter.shopType === 'flagship') {
          return item.shopType === 'flagship' || item.shopType === 'tmall';
        }
        if (filter.shopType === 'self_operated') {
          return item.shopType === 'self_operated';
        }
        return true;
      });
    }

    if (filter.freeShipping) {
      result = result.filter((item) => (item.shippingFee || 0) === 0);
    }

    if (filter.hasCoupon) {
      result = result.filter((item) => (item.couponAmount || 0) > 0);
    }

    if (filter.color) {
      result = result.filter((item) =>
        (item.color || item.title || '').includes(filter.color!),
      );
    }

    if (filter.brand) {
      result = result.filter((item) =>
        (item.brand || item.title || '').includes(filter.brand!),
      );
    }

    // Sort
    if (filter.sortBy) {
      result.sort((a, b) => {
        const aPrice = (a.price || 0) - (a.couponAmount || 0);
        const bPrice = (b.price || 0) - (b.couponAmount || 0);
        switch (filter.sortBy) {
          case 'price_asc': return aPrice - bPrice;
          case 'price_desc': return bPrice - aPrice;
          case 'sales_desc': return (b.salesVolume || 0) - (a.salesVolume || 0);
          case 'rating_desc': return (b.sellerRating || 0) - (a.sellerRating || 0);
          default: return 0;
        }
      });
    }

    return result;
  }

  /**
   * Generate filter chips for display
   */
  toFilterChips(filter: StructuredFilter): { label: string; key: string; value: any }[] {
    const chips: { label: string; key: string; value: any }[] = [];
    if (filter.priceMax) chips.push({ label: `${filter.priceMax}元以内`, key: 'priceMax', value: filter.priceMax });
    if (filter.priceMin) chips.push({ label: `${filter.priceMin}元以上`, key: 'priceMin', value: filter.priceMin });
    if (filter.platform) {
      const names: Record<string, string> = { taobao: '淘宝', jd: '京东', pdd: '拼多多' };
      chips.push({ label: names[filter.platform] || filter.platform, key: 'platform', value: filter.platform });
    }
    if (filter.shopType) {
      const names: Record<string, string> = { flagship: '旗舰店', self_operated: '自营', tmall: '天猫' };
      chips.push({ label: names[filter.shopType] || filter.shopType, key: 'shopType', value: filter.shopType });
    }
    if (filter.freeShipping) chips.push({ label: '包邮', key: 'freeShipping', value: true });
    if (filter.hasCoupon) chips.push({ label: '有优惠券', key: 'hasCoupon', value: true });
    return chips;
  }
}
