import { Module, DynamicModule, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FormController } from './controllers/form.controller';
import { FormService } from './services/form.service';
import { FormResolver } from './resolvers/form.resolvers';
import { RepositoryEnum } from '../common/const/repository.enum';
import { FormRepository } from './repositories/form.repository';
import { Neo4jModule } from 'sgnm-neo4j';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from '../common/const/exceptionFilter/http-exception.filter';
import { FormMainService } from './services/form-main.service';
import { FormMainRepository } from './repositories/form-main.repository';
import { FormResponseRepository } from './repositories/form-response.repository';
import { FormResponseService } from './services/form-response.service';

@Global()
@Module({
  imports: [HttpModule],
  controllers: [FormController],
})
export class FormModule {
  static forRootAsync(options): DynamicModule {
    return {
      module: FormModule,
      imports: [
        options.OGM.OGM_MODULE,
        Neo4jModule.forRootAsync({
          imports: options.Neo4jModule.imports, // ConfigModule gibi modülleri dışarıdan alabilirsiniz
          inject: options.Neo4jModule.inject,
          useFactory: options.Neo4jModule.useFactory,
        }),
      ],
      providers: [
        FormResolver,
        FormService,
        FormMainService,
        FormResponseService,
        {
          provide: RepositoryEnum.FORM,
          useClass: FormRepository,
        },
        {
          provide: RepositoryEnum.FORM_MAIN,
          useClass: FormMainRepository,
        },
        {
          provide: RepositoryEnum.FORM_RESPONSE,
          useClass: FormResponseRepository,
        },
        {
          provide: APP_FILTER,
          useClass: HttpExceptionFilter,
        },
        {
          provide: 'FORM_TYPES',
          useValue: options.formTypes, // Adding form types as a provider
        },
      ],
      exports: [FormResponseService], // Eğer diğer modüllerde kullanılması gerekiyorsa
    };
  }
}
