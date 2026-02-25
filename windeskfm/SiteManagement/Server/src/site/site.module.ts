import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { SiteResolver } from './site.resolver';
import { SiteRepository } from './repositories/site.repository';
import { SiteService } from './services/site.service';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [SiteService, SiteRepository, SiteResolver],
  exports: [SiteService],
})
export class SiteModule {}
