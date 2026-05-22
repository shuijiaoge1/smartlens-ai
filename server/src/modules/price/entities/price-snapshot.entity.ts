import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('price_snapshots')
export class PriceSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ type: 'varchar', length: 16 })
  platform: string; // 'taobao' | 'jd' | 'pdd'

  @Column({ type: 'float' })
  price: number;

  @Column({ name: 'original_price', type: 'float', nullable: true })
  originalPrice: number | null;

  @Column({ name: 'coupon_amount', type: 'float', default: 0 })
  couponAmount: number;

  @Column({ name: 'shipping_fee', type: 'float', default: 0 })
  shippingFee: number;

  @Column({ name: 'in_stock', type: 'boolean', default: true })
  inStock: boolean;

  @Column({ name: 'seller_name', type: 'varchar', length: 128, nullable: true })
  sellerName: string | null;

  @Column({ name: 'seller_rating', type: 'float', nullable: true })
  sellerRating: number | null;

  @Column({ name: 'shop_type', type: 'varchar', length: 32, default: 'regular' })
  shopType: string;

  @Column({ name: 'sales_volume', type: 'int', default: 0 })
  salesVolume: number;

  @Column({ name: 'product_url', type: 'text', nullable: true })
  productUrl: string | null;

  @Column({ name: 'affiliate_url', type: 'text', nullable: true })
  affiliateUrl: string | null;

  @Column({ name: 'snapshot_at', type: 'datetime' })
  snapshotAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
