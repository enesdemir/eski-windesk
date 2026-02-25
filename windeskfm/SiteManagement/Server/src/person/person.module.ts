import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { PersonService } from './services/person.service';
import { PersonRepository } from './repositories/person.repository';
import { PersonResolver } from './person.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [PersonService, PersonRepository, PersonResolver],
  exports: [PersonService],
})
export class PersonModule {}
