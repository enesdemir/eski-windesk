import { Module } from '@nestjs/common';

import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpModule } from '@nestjs/axios';
import { OgmModule } from 'src/ogm/ogm.module';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { EmployeeOperationsResolver } from './resolvers/employee-operations.resolver';
import { EmployeeOperationsService } from './services/employee-operations.service';
import { EmployeeOperationsRepository } from './repositories/employee-operations.repository';
import { ClassificationModule } from 'src/classification/classification.module';
import { EmployeeController } from './controller/employeeOperations.controller';
import { AuditLogModule } from 'src/audit-log/audit-log.module';

@Module({
  imports: [HttpModule, OgmModule, ClassificationModule, AuditLogModule],
  controllers: [EmployeeController],
  providers: [
    EmployeeOperationsResolver, 
    EmployeeOperationsService,

    {
      provide: RepositoryEnums.EMPLOYEE_OPERATIONS,
      useClass: EmployeeOperationsRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator }
  ],
  exports: [EmployeeOperationsService],
})
export class EmployeeOperationsModule {}
