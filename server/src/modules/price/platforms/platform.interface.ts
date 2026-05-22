export interface PlatformSearchResult {
  externalId: string;
  title: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
  shopName: string;
  shopType: 'flagship' | 'tmall' | 'self_operated' | 'regular';
  salesVolume: number;
  productUrl: string;
  affiliateUrl: string;
  couponAmount: number;
  shippingFee: number;
  inStock: boolean;
  sellerRating: number;
}

export interface PriceInfo {
  price: number;
  originalPrice: number | null;
  couponAmount: number;
  shippingFee: number;
  inStock: boolean;
}

export interface IPlatformFetcher {
  readonly platform: string;
  searchByAttributes(attrs: { keyword: string; category?: string; brand?: string }): Promise<PlatformSearchResult[]>;
  getPrice(externalId: string): Promise<PriceInfo>;
  getAffiliateUrl(externalId: string): Promise<string>;
}
