import { Module } from '@nestjs/common';
import { CompanyResolver } from './company.resolver';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { CompanyRepository } from './repositories/company.repository';
import { CompanyService } from './services/company.service';

@Module({
  imports: [HttpModule, OgmModule],
  providers: [CompanyResolver, CompanyRepository, CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
