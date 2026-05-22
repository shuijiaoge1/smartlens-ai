import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('product_matches')
export class ProductMatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'recognized_product_id', type: 'uuid' })
  recognizedProductId: string;

  @Column({ name: 'matched_product_id', type: 'uuid' })
  matchedProductId: string;

  @Column({ name: 'similarity_score', type: 'float' })
  similarityScore: number;

  @Column({ name: 'match_method', type: 'varchar', length: 32, default: 'embedding' })
  matchMethod: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
