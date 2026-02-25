import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
const sharp = require('sharp');

@Controller('image-processing')
export class ImageProcessingController {
  // Orijinal resmi döndüren endpoint
  @Get('original-image')
  async getOriginalImage(@Query('url') url: string): Promise<string> {
    if (!url) {
      throw new HttpException('url parametresi gerekli', HttpStatus.BAD_REQUEST);
    }

    try {
      // Resmi indir
      const response = await axios.get(url, { responseType: 'arraybuffer' });

      // Base64 formatına dönüştür
      const base64 = Buffer.from(response.data).toString('base64');
      const contentType = response.headers['content-type'] || 'image/png';
      const dataUrl = `data:${contentType};base64,${base64}`;

      // Orijinal resmi döndür
      return dataUrl;
    } catch (error) {
      console.error('Resim çekme hatası:', error.message);
      throw new HttpException(
        'Resim alınırken bir hata oluştu',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Resme border-radius uygulayan endpoint
  @Get('rounded-image')
  async getRoundedImage(@Query('url') url: string, @Query("borderRadius") borderRadius: string, @Query("width") width?: string, @Query("height") height?: string): Promise<string> {
    if (!url) {
      throw new HttpException('url parametresi gerekli', HttpStatus.BAD_REQUEST);
    }

    const borderRadiusNum = Number(borderRadius) * 5;
    if (isNaN(borderRadiusNum) || borderRadiusNum < 0) {
      throw new HttpException('borderRadius parametresi geçerli bir değer olmalı', HttpStatus.BAD_REQUEST);
    }

    const widthNum = width ? Number(width) : undefined;
    const heightNum = height ? Number(height) : undefined;

    if ((width && isNaN(widthNum)) || (height && isNaN(heightNum))) {
      throw new HttpException('width ve height parametreleri geçerli sayılar olmalı', HttpStatus.BAD_REQUEST);
    }

    try {
      // Resmi indir
      const response = await axios.get(url, { responseType: 'arraybuffer' });

      // Buffer oluştur
      const inputBuffer = Buffer.from(response.data);

      // Resim metadata'sını al
      const image = sharp(inputBuffer);
      const metadata = await image.metadata();

      // Oranları koruyarak resmi yeniden boyutlandır
      const originalWidth = metadata.width || 0;
      const originalHeight = metadata.height || 0;
      const aspectRatio = originalWidth / originalHeight;

      let resizeWidth = originalWidth;
      let resizeHeight = originalHeight;

      if (widthNum && heightNum) {
        if (widthNum / heightNum > aspectRatio) {
          resizeWidth = Math.round(originalHeight * (widthNum / heightNum));
        } else {
          resizeHeight = Math.round(originalWidth * (heightNum / widthNum));
        }
      } else if (widthNum) {
        resizeHeight = Math.round(originalWidth * (widthNum / originalWidth));
      } else if (heightNum) {
        resizeWidth = Math.round(originalHeight * (heightNum / originalHeight));
      }

      // Border-radius maskesi oluştur
      const roundedSvg = `<svg width="${resizeWidth}" height="${resizeHeight}">
        <rect x="0" y="0" width="${resizeWidth}" height="${resizeHeight}" rx="${borderRadiusNum}" ry="${borderRadiusNum}" fill="white"/>
      </svg>`;

      // Resme maske uygula ve PNG'ye dönüştür
      const roundedImageBuffer = await image
        .resize(resizeWidth, resizeHeight) // Boyutları ayarla
        .composite([{ input: Buffer.from(roundedSvg), blend: 'dest-in' }]) // Border-radius maskesi uygula
        .png() // PNG formatına dönüştür
        .toBuffer();

      // Base64 formatına dönüştür
      const base64 = roundedImageBuffer.toString('base64');
      const dataUrl = `data:image/png;base64,${base64}`;

      // Yuvarlatılmış resmi döndür
      return dataUrl;
    } catch (error) {
      console.error('Resim işleme hatası:', error.message);
      throw new HttpException(
        'Resim işlenirken bir hata oluştu',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
