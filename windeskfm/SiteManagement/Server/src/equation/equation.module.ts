import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [],
  exports: [],
})
export class EquationModule {}
