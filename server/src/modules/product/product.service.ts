import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductMatch } from './entities/product-match.entity';
import { StructuredProductInfo } from '../recognition/volcano-ark.client';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(ProductMatch)
    private matchRepo: Repository<ProductMatch>,
  ) {}

  async createRecognizedProduct(
    structured: StructuredProductInfo,
    imageUrls: string[],
    thumbnailUrl: string,
    embedding: number[],
  ): Promise<Product> {
    const product = this.productRepo.create({
      source: 'recognized',
      title: structured.description,
      category: structured.category,
      subCategory: structured.subCategory,
      brand: structured.brand,
      color: structured.color,
      style: structured.style,
      material: structured.material,
      attributes: { keywords: structured.keywords, estimatedPriceRange: structured.estimatedPriceRange },
      imageUrls,
      thumbnailUrl,
      embeddingStr: JSON.stringify(embedding),
    });
    return this.productRepo.save(product);
  }

  async findById(id: string): Promise<Product> {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('商品不存在');
    return product;
  }

  async findSimilar(embedding: number[], limit = 20): Promise<Product[]> {
    // Cosine similarity via pgvector raw SQL
    const embStr = `[${embedding.join(',')}]`;
    try {
      const results = await this.productRepo.query(
        `SELECT p.*, 1 - (p.embedding <=> $1::vector) AS similarity
         FROM products p
         WHERE p.embedding IS NOT NULL AND p.source != 'recognized'
         ORDER BY p.embedding <=> $1::vector
         LIMIT $2`,
        [embStr, limit],
      );
      return results;
    } catch {
      // Fallback: keyword-based search when pgvector not available
      return this.keywordSearch(embeddingToKeywords(embedding), limit);
    }
  }

  async keywordSearch(query: string, limit = 20): Promise<Product[]> {
    return this.productRepo.find({
      where: [
        { title: Like(`%${query}%`) },
        { brand: Like(`%${query}%`) },
        { category: Like(`%${query}%`) },
      ],
      take: limit,
    });
  }

  async searchProducts(filters: {
    keyword?: string;
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    platform?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ items: Product[]; total: number }> {
    const qb = this.productRepo.createQueryBuilder('p')
      .where('p.source != :source', { source: 'recognized' });

    if (filters.keyword) {
      qb.andWhere('p.title ILIKE :kw', { kw: `%${filters.keyword}%` });
    }
    if (filters.category) {
      qb.andWhere('p.category = :cat', { cat: filters.category });
    }
    if (filters.brand) {
      qb.andWhere('p.brand = :brand', { brand: filters.brand });
    }
    if (filters.platform) {
      qb.andWhere('p.source = :platform', { platform: filters.platform });
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('p.created_at', 'DESC')
      .skip(filters.offset || 0)
      .take(filters.limit || 20)
      .getMany();

    return { items, total };
  }

  async createMatch(recognizedId: string, matchedId: string, similarity: number, method: string): Promise<ProductMatch> {
    const match = this.matchRepo.create({
      recognizedProductId: recognizedId,
      matchedProductId: matchedId,
      similarityScore: similarity,
      matchMethod: method,
    });
    return this.matchRepo.save(match);
  }

  async getMatches(recognizedId: string): Promise<Product[]> {
    const matches = await this.matchRepo.find({
      where: { recognizedProductId: recognizedId },
      order: { similarityScore: 'DESC' },
    });
    if (matches.length === 0) return [];

    const ids = matches.map((m) => m.matchedProductId);
    return this.productRepo.findByIds(ids);
  }
}

function embeddingToKeywords(embedding: number[]): string {
  // Simplified: use embedding values to create a pseudo-keyword
  const hash = embedding.slice(0, 10).reduce((a, b) => a + Math.abs(b), 0);
  const keywords = ['耳机', '数码', '手机', '衣服', '鞋子', '包包', '化妆品'];
  return keywords[Math.floor(hash) % keywords.length];
}
