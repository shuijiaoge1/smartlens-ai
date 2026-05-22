import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface StructuredProductInfo {
  category: string;
  subCategory: string;
  brand: string;
  color: string;
  style: string;
  material: string;
  estimatedPriceRange: { min: number; max: number; currency: string };
  keywords: string[];
  description: string;
}

@Injectable()
export class VolcanoArkClient {
  private apiKey: string;
  private model: string;
  private baseUrl = 'https://ark.cn-beijing.volces.com/api/v3';

  constructor(private config: ConfigService) {
    this.apiKey = this.config.get('volcano.arkApiKey') || '';
    this.model = this.config.get('volcano.arkModel') || 'doubao-pro-32k';
  }

  /**
   * Extract structured product info from visual recognition results
   */
  async extractProductInfo(visualResult: {
    categories: { name: string; confidence: number }[];
    attributes: Record<string, string>;
  }): Promise<StructuredProductInfo> {
    const prompt = this.buildExtractionPrompt(visualResult);

    if (!this.apiKey) {
      return this.mockExtract(visualResult);
    }

    try {
      const response = await this.chat([
        { role: 'system', content: '你是商品信息提取专家。只输出合法JSON，不要解释。' },
        { role: 'user', content: prompt },
      ]);

      const text = response.choices?.[0]?.message?.content || '';
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return this.mockExtract(visualResult);
    } catch (err) {
      console.warn('[VolcanoArk] Extract failed, using fallback:', err.message);
      return this.mockExtract(visualResult);
    }
  }

  /**
   * Parse natural language filter text into structured filters
   */
  async parseFilter(userText: string, context?: string): Promise<Record<string, any>> {
    if (!this.apiKey) {
      return this.mockParseFilter(userText);
    }

    const systemPrompt = `你是电商商品搜索过滤解析器。将用户的中文自然语言输入转换为结构化过滤条件。
只输出合法的JSON，不要输出解释。

支持的条件类型：
- price_min: 最低价格(数字,单位:元)
- price_max: 最高价格(数字,单位:元)
- platform: 平台("taobao"|"jd"|"pdd")
- shop_type: 店铺类型("flagship"=旗舰店,"self_operated"=自营,"tmall"=天猫,"regular"=普通)
- brand: 品牌名称
- color: 颜色
- sort_by: 排序("price_asc"|"price_desc"|"sales_desc"|"rating_desc")
- free_shipping: 免运费(boolean)
- has_coupon: 有优惠券(boolean)
- keywords: 关键词(string数组)`;

    try {
      const response = await this.chat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userText },
      ]);
      const text = response.choices?.[0]?.message?.content || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (err) {
      console.warn('[VolcanoArk] Filter parse failed:', err.message);
    }
    return this.mockParseFilter(userText);
  }

  private async chat(messages: { role: string; content: string }[]): Promise<any> {
    const url = `${this.baseUrl}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.1,
        max_tokens: 1000,
      }),
    });
    return res.json();
  }

  private buildExtractionPrompt(visual: any): string {
    return `根据图像识别结果，提取商品结构化信息：
分类: ${JSON.stringify(visual.categories)}
属性: ${JSON.stringify(visual.attributes)}

返回JSON格式:
{
  "category": "中文一级类目",
  "subCategory": "中文二级类目",
  "brand": "品牌名称或null",
  "color": "颜色或null",
  "style": "款式或null",
  "material": "材质或null",
  "estimatedPriceRange": {"min": 最低价, "max": 最高价, "currency": "CNY"},
  "keywords": ["关键词1", "关键词2"],
  "description": "一句话商品描述"
}`;
  }

  private mockExtract(visual: any): StructuredProductInfo {
    const cats = visual.categories || [];
    const attrs = visual.attributes || {};
    return {
      category: cats[0]?.name || '未知',
      subCategory: cats[1]?.name || cats[0]?.name || '未知',
      brand: attrs.brand || null,
      color: attrs.color || null,
      style: attrs.style || null,
      material: attrs.material || null,
      estimatedPriceRange: { min: 50, max: 2000, currency: 'CNY' },
      keywords: [cats[0]?.name, attrs.brand, attrs.color, attrs.style].filter(Boolean),
      description: `${attrs.brand || ''}${attrs.color || ''}${cats[0]?.name || '商品'}，${attrs.style || ''}款式`,
    };
  }

  private mockParseFilter(text: string): Record<string, any> {
    const filters: Record<string, any> = {};

    if (/便宜|低|划算|便宜点/.test(text)) filters.sort_by = 'price_asc';
    if (/贵|高端|好/.test(text)) filters.sort_by = 'price_desc';
    if (/(\d+)块|(\d+)元|(\d+)以内/.test(text)) {
      const m = text.match(/(\d+)/);
      if (m) {
        if (/以内|以下|不超过/.test(text)) filters.price_max = parseInt(m[1]);
        else if (/以上|至少/.test(text)) filters.price_min = parseInt(m[1]);
      }
    }
    if (/旗舰|天猫/.test(text)) filters.shop_type = 'flagship';
    if (/自营/.test(text)) filters.shop_type = 'self_operated';
    if (/京东/.test(text)) filters.platform = 'jd';
    if (/淘宝|天猫/.test(text)) filters.platform = 'taobao';
    if (/拼多多/.test(text)) filters.platform = 'pdd';
    if (/黑/.test(text)) filters.color = '黑色';
    if (/白/.test(text)) filters.color = '白色';
    if (/免邮|包邮/.test(text)) filters.free_shipping = true;
    if (/优惠券|券/.test(text)) filters.has_coupon = true;

    return filters;
  }
}
