import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

export interface ProductRecognitionResult {
  categories: { name: string; confidence: number }[];
  attributes: {
    brand?: string;
    color?: string;
    style?: string;
    material?: string;
    pattern?: string;
    gender?: string;
    season?: string;
  };
  objects: { label: string; bbox?: number[]; confidence: number }[];
}

@Injectable()
export class VolcanoVisualClient {
  private accessKey: string;
  private secretKey: string;
  private host: string;
  private region = 'cn-north-1';
  private service = 'visual';

  constructor(private config: ConfigService) {
    this.accessKey = this.config.get('volcano.accessKey') || '';
    this.secretKey = this.config.get('volcano.secretKey') || '';
    this.host = this.config.get('volcano.visualApiHost') || 'visual.volcengineapi.com';
  }

  /**
   * Recognize product from image using Volcano Engine Visual API
   */
  async recognizeProduct(imageUrl: string): Promise<ProductRecognitionResult> {
    // When no credentials, return mock AI result for development
    if (!this.accessKey || !this.secretKey) {
      return this.mockRecognize(imageUrl);
    }

    const payload = JSON.stringify({
      image_url: imageUrl,
      scene: 'product',
      max_results: 5,
    });

    try {
      const response = await this.request('ImageProductRecognition', payload);
      return this.parseResponse(response);
    } catch (err) {
      console.warn('[VolcanoVisual] API call failed, using mock:', err.message);
      return this.mockRecognize(imageUrl);
    }
  }

  /**
   * Tag image with general labels
   */
  async tagImage(imageUrl: string): Promise<string[]> {
    if (!this.accessKey || !this.secretKey) {
      return this.mockTags();
    }

    const payload = JSON.stringify({ image_url: imageUrl, limit: 10 });

    try {
      const response = await this.request('ImageTag', payload);
      return (response.data?.tags || []).map((t: any) => t.name || t);
    } catch {
      return this.mockTags();
    }
  }

  private async request(action: string, payload: string): Promise<any> {
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const body = JSON.stringify(JSON.parse(payload));

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Host': this.host,
      'X-Date': timestamp,
    };

    // Volcano V4 signature
    const signedHeaders = this.signRequest('POST', '/', headers, body, timestamp);

    const url = `https://${this.host}/?Action=${action}&Version=2022-08-31`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { ...headers, Authorization: signedHeaders },
      body,
    });

    return res.json();
  }

  private signRequest(method: string, path: string, headers: Record<string, string>, body: string, timestamp: string): string {
    const algorithm = 'HMAC-SHA256';
    const credentialScope = `${timestamp.slice(0, 8)}/${this.region}/${this.service}/request`;
    const hashedPayload = crypto.createHash('sha256').update(body).digest('hex');

    const signedHeadersStr = Object.keys(headers)
      .sort()
      .map((k) => k.toLowerCase())
      .join(';');

    const canonicalRequest = [
      method,
      path,
      '',
      ...Object.keys(headers)
        .sort()
        .map((k) => `${k.toLowerCase()}:${headers[k].trim()}`),
      '',
      signedHeadersStr,
      hashedPayload,
    ].join('\n');

    const hashedCanonicalRequest = crypto.createHash('sha256').update(canonicalRequest).digest('hex');

    const stringToSign = [
      algorithm,
      timestamp,
      credentialScope,
      hashedCanonicalRequest,
    ].join('\n');

    const kDate = this.hmacSha256(this.secretKey, timestamp.slice(0, 8));
    const kRegion = this.hmacSha256(kDate, this.region);
    const kService = this.hmacSha256(kRegion, this.service);
    const kSigning = this.hmacSha256(kService, 'request');
    const signature = crypto
      .createHmac('sha256', kSigning)
      .update(stringToSign)
      .digest('hex');

    return `${algorithm} Credential=${this.accessKey}/${credentialScope}, SignedHeaders=${signedHeadersStr}, Signature=${signature}`;
  }

  private hmacSha256(key: string | Buffer, data: string): Buffer {
    return crypto.createHmac('sha256', key).update(data).digest() as Buffer;
  }

  private parseResponse(response: any): ProductRecognitionResult {
    const data = response.data || response;
    return {
      categories: (data.categories || []).map((c: any) => ({
        name: c.name || c,
        confidence: c.confidence || c.score || 0,
      })),
      attributes: {
        brand: data.attributes?.brand || data.brand,
        color: data.attributes?.color || data.color,
        style: data.attributes?.style || data.style,
        material: data.attributes?.material || data.material,
        pattern: data.attributes?.pattern,
        gender: data.attributes?.gender,
        season: data.attributes?.season,
      },
      objects: (data.objects || []).map((o: any) => ({
        label: o.label || o.name || o,
        bbox: o.bbox || o.box,
        confidence: o.confidence || o.score || 0,
      })),
    };
  }

  /** Development mock */
  private mockRecognize(_imageUrl: string): ProductRecognitionResult {
    return {
      categories: [
        { name: '数码产品', confidence: 0.95 },
        { name: '耳机', confidence: 0.91 },
        { name: '蓝牙耳机', confidence: 0.87 },
      ],
      attributes: {
        brand: 'Sony',
        color: '黑色',
        style: '头戴式',
        material: '塑料+蛋白皮',
      },
      objects: [
        { label: '耳机', confidence: 0.93 },
        { label: '品牌logo', confidence: 0.88 },
      ],
    };
  }

  private mockTags(): string[] {
    return ['耳机', '蓝牙', '电子产品', 'Sony', '黑色', '头戴式', '数码'];
  }
}
