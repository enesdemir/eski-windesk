import { Controller, HttpException, UseFilters, Logger } from '@nestjs/common';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { EmployeeOperationsService } from '../services/employee-operations.service';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('employee-operations')
export class EmployeeListenerController {
  constructor(
    private readonly employeeService: EmployeeOperationsService,
    private readonly kafkaService: NestKafkaService
  ) {}

  @EventPattern('createUserListener')
  async updateEmployee(@Payload() message) {
    try {
       const {referenceId, referenceLabel, url} = message;

      
      }  
     catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
}

}
