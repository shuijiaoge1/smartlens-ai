import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 16 })
  source: string; // 'recognized' | 'taobao' | 'jd' | 'pdd'

  @Column({ name: 'external_id', type: 'varchar', length: 128, nullable: true })
  externalId: string | null;

  @Column({ name: 'platform_url', type: 'text', nullable: true })
  platformUrl: string | null;

  @Column({ type: 'varchar', length: 512 })
  title: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  category: string | null;

  @Column({ name: 'sub_category', type: 'varchar', length: 128, nullable: true })
  subCategory: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  brand: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  style: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  color: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  material: string | null;

  @Column({ type: 'simple-json', default: '{}' })
  attributes: Record<string, any>;

  @Column({ name: 'image_urls', type: 'simple-json', default: '[]' })
  imageUrls: string[];

  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl: string | null;

  // pgvector embedding column - stored as text for compatibility, handled via raw SQL
  @Column({ type: 'text', nullable: true, select: false })
  embeddingStr: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
