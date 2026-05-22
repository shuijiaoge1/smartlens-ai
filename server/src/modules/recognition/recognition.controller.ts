import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { RecognitionService } from './recognition.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('recognition')
export class RecognitionController {
  constructor(private recognitionService: RecognitionService) {}

  @UseGuards(JwtAuthGuard)
  @Post('analyze')
  async analyze(@Body() body: { imageUrl: string }) {
    return this.recognitionService.recognize(body.imageUrl);
  }
}
