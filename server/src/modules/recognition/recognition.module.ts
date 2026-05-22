import { Module } from '@nestjs/common';
import { RecognitionController } from './recognition.controller';
import { RecognitionService } from './recognition.service';
import { VolcanoVisualClient } from './volcano-visual.client';
import { VolcanoArkClient } from './volcano-ark.client';

@Module({
  controllers: [RecognitionController],
  providers: [RecognitionService, VolcanoVisualClient, VolcanoArkClient],
  exports: [RecognitionService, VolcanoVisualClient, VolcanoArkClient],
})
export class RecognitionModule {}
