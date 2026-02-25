import { Module } from '@nestjs/common';
import { OgmService } from './ogm.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [{ provide: 'OGM_SERVICE', useClass: OgmService }],
  exports: [`OGM_SERVICE`],
})
export class OgmModule {}

