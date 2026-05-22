import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';
import sharp from 'sharp';

@Injectable()
export class UploadService {
  private uploadDir: string;

  constructor(private config: ConfigService) {
    this.uploadDir = path.resolve(__dirname, '../../../uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadImage(file: Express.Multer.File): Promise<{ imageId: string; imageUrl: string; thumbnailUrl: string }> {
    if (!file) throw new BadRequestException('请选择图片');

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('仅支持 JPG、PNG、WebP 格式');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('图片大小不能超过 10MB');
    }

    const imageId = uuid();
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `${imageId}${ext}`;
    const thumbFilename = `${imageId}_thumb${ext}`;

    const filePath = path.join(this.uploadDir, filename);
    const thumbPath = path.join(this.uploadDir, thumbFilename);

    // Generate thumbnail (400px)
    await sharp(file.buffer)
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(thumbPath);

    // Save original (resize if > 1920px)
    await sharp(file.buffer)
      .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toFile(filePath);

    const baseUrl = `http://localhost:${this.config.get('port') || 3000}`;
    return {
      imageId,
      imageUrl: `${baseUrl}/uploads/${filename}`,
      thumbnailUrl: `${baseUrl}/uploads/${thumbFilename}`,
    };
  }

  getFilePath(imageId: string, thumb = false): string | null {
    const dir = this.uploadDir;
    const files = fs.readdirSync(dir);
    const found = files.find((f) => {
      if (thumb) return f.startsWith(`${imageId}_thumb`);
      return f.startsWith(imageId) && !f.includes('_thumb');
    });
    return found ? path.join(dir, found) : null;
  }
}
