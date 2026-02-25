import { Module } from '@nestjs/common';
import { ImageProcessingController } from './image-processing.controller';

@Module({
  controllers: [ImageProcessingController],
})
export class ImageProcessingModule {}
