import { Injectable, BadRequestException } from '@nestjs/common';
import { VolcanoVisualClient, ProductRecognitionResult } from './volcano-visual.client';
import { VolcanoArkClient, StructuredProductInfo } from './volcano-ark.client';

export interface RecognitionOutput {
  visual: ProductRecognitionResult;
  structured: StructuredProductInfo;
  tags: string[];
}

@Injectable()
export class RecognitionService {
  constructor(
    private visualClient: VolcanoVisualClient,
    private arkClient: VolcanoArkClient,
  ) {}

  /**
   * Full recognition pipeline: image → visual API → Ark LLM → structured info
   */
  async recognize(imageUrl: string): Promise<RecognitionOutput> {
    if (!imageUrl) throw new BadRequestException('请提供图片URL');

    // Step 1: Volcano Visual API - product recognition
    const visual = await this.visualClient.recognizeProduct(imageUrl);

    // Step 2: Get image tags
    const tags = await this.visualClient.tagImage(imageUrl);

    // Step 3: Volcano Ark LLM - structured extraction
    const structured = await this.arkClient.extractProductInfo({
      categories: visual.categories,
      attributes: visual.attributes,
    });

    return { visual, structured, tags };
  }

  /**
   * Generate a text representation for embedding
   */
  generateEmbeddingText(output: RecognitionOutput): string {
    const { structured, tags } = output;
    return [
      structured.category,
      structured.subCategory,
      structured.brand,
      structured.color,
      structured.style,
      structured.material,
      ...tags,
    ]
      .filter(Boolean)
      .join(' ');
  }
}
