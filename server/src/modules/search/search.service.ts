import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import { v4 as uuid } from 'uuid';
import { RecognitionService } from '../recognition/recognition.service';
import { ProductService } from '../product/product.service';
import { PriceService, PlatformPrice } from '../price/price.service';
import { FilterService, StructuredFilter } from '../filter/filter.service';
import { Product } from '../product/entities/product.entity';
import { UploadService } from '../upload/upload.service';

interface SearchProgress {
  searchId: string;
  status: 'uploading' | 'recognizing' | 'extracting' | 'matching' | 'fetching_prices' | 'done' | 'error';
  progress: number; // 0-1
  recognizedProduct?: Product;
  platforms: {
    platform: string;
    status: 'pending' | 'fetching' | 'done' | 'error';
    items: PlatformPrice[];
    message?: string;
  }[];
  error?: string;
}

@Injectable()
export class SearchService {
  constructor(
    private recognitionService: RecognitionService,
    private productService: ProductService,
    private priceService: PriceService,
    private filterService: FilterService,
    private uploadService: UploadService,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  /**
   * Main search pipeline: image → recognition → matching → prices
   * Returns an async generator for SSE streaming
   */
  async *searchByPhoto(imageId: string, filterText?: string): AsyncGenerator<SearchProgress> {
    const searchId = uuid();
    const progress: SearchProgress = {
      searchId,
      status: 'uploading',
      progress: 0,
      platforms: [
        { platform: 'taobao', status: 'pending', items: [] },
        { platform: 'jd', status: 'pending', items: [] },
        { platform: 'pdd', status: 'pending', items: [] },
      ],
    };

    yield { ...progress, status: 'uploading', progress: 0.05 };

    try {
      // Step 1: Get image URL
      const imagePath = this.uploadService.getFilePath(imageId);
      if (!imagePath) {
        throw new Error('图片不存在或已过期');
      }
      const ext = path.extname(imagePath) || '.jpg';
      const imageUrl = `http://localhost:${process.env.PORT || 3000}/uploads/${imageId}${ext}`;

      // Step 2: AI Recognition
      yield { ...progress, status: 'recognizing', progress: 0.15 };
      const recognition = await this.recognitionService.recognize(imageUrl);

      // Step 3: Generate embedding and save recognized product
      yield { ...progress, status: 'extracting', progress: 0.35 };
      const embeddingText = this.recognitionService.generateEmbeddingText(recognition);
      const embedding = this.simpleEmbedding(embeddingText);

      const recognizedProduct = await this.productService.createRecognizedProduct(
        recognition.structured,
        [imageUrl],
        imageUrl,
        embedding,
      );
      progress.recognizedProduct = recognizedProduct;

      // Step 4: Search across platforms
      yield { ...progress, status: 'fetching_prices', progress: 0.50 };

      const priceComparison = await this.priceService.comparePrices(recognizedProduct);

      // Map results back to progress platforms
      for (const platformPrice of priceComparison.platforms) {
        const pf = progress.platforms.find((p) => p.platform === platformPrice.platform);
        if (pf) {
          pf.status = 'done';
          pf.items.push(platformPrice);
        }
      }

      // Update remaining platforms as done
      for (const pf of progress.platforms) {
        if (pf.status === 'pending') pf.status = 'error';
      }

      // Step 5: Apply NL filter if provided
      if (filterText && priceComparison.platforms.length > 0) {
        const filter = await this.filterService.parseFilter(filterText);
        const allItems = priceComparison.platforms.map((p) => ({
          ...p,
          effectivePrice: p.price - p.couponAmount,
        }));
        const filtered = this.filterService.applyFilters(allItems, filter);

        // Update progress with filtered results
        for (const pf of progress.platforms) {
          pf.items = pf.items.filter((item) =>
            filtered.some(
              (f) => f.platform === pf.platform && f.productUrl === item.productUrl,
            ),
          );
        }
      }

      // Save price snapshots
      await this.priceService.savePriceSnapshots(recognizedProduct.id, priceComparison.platforms);

      yield { ...progress, status: 'done', progress: 1.0 };
    } catch (err) {
      yield { ...progress, status: 'error', error: err.message, progress: 0 };
    }
  }

  /**
   * Simple text embedding (in production use bge-large-zh or similar)
   */
  private simpleEmbedding(text: string): number[] {
    // Hash-based pseudo-embedding for development
    // In production, call Volcano Ark embedding API or use open-source model
    const dims = 256;
    const embedding = new Array(dims).fill(0);
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      const idx = (charCode * 31 + i * 7) % dims;
      embedding[idx] += 1;
    }
    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((a, b) => a + b * b, 0));
    return embedding.map((v) => v / (magnitude || 1));
  }
}
