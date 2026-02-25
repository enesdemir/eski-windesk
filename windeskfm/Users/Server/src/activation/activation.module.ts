import { Module } from '@nestjs/common';
import { ActivationService } from './services/activation.service';
import { ActivationRepository } from './repositories/activation.repository';
import { ActivationResolver } from './activation.resolver';
import { ActivationController } from './controllers/activation.controller';
import { OgmModule } from 'src/ogm/ogm.module';

@Module({
  providers: [ActivationService, ActivationRepository, ActivationResolver],
  controllers: [ActivationController],
  imports: [OgmModule],
  exports: [ActivationService],
})
export class ActivationModule {}
