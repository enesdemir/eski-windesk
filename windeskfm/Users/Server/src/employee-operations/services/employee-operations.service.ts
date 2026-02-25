import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';
import { EmployeeOperationsRepository } from '../repositories/employee-operations.repository';
import { EmployeeInput } from 'src/graphql/gql-types';
import { Classification } from 'src/classification/entities/classification.entity';
import { ClassificationService } from 'src/classification/classification.service';


@Injectable()
export class EmployeeOperationsService {
  constructor(
    @Inject(RepositoryEnums.EMPLOYEE_OPERATIONS)

    private readonly employeeOperationsRepository: EmployeeOperationsRepository,
    private readonly classificationService:  ClassificationService
  ) {}


  async create(employeeInput: EmployeeInput, header) {
    
    try {
      //const {employeeCategory} = employeeInput?.employeePropsInput;
      // let employeeCategory;
      // const pidInfos = await this.getPid(employeeCategory, header);
      // const {category, pidOrder, pid, employeeCategoryStr} = pidInfos;
      // employeeInput.employeePropsInput.employeeCategoryStr = category[0]?.code;
      // employeeInput.employeePropsInput.pidOrder = pidOrder;
      // employeeInput.employeePropsInput.pid=pid;
      
      // const employee = await this.employeeOperationsRepository.create(employeeInput, category, header);
      // return employee;
    } 
    catch (error) {
      if (error?.response?.code == 1 || error?.response?.code == 2) {
         throw new HttpException(error?.response?.key, HttpStatus.NOT_FOUND);
      }
      else {
        throw new HttpException("Employee could not created", HttpStatus.NOT_FOUND);
      }
    }
   }
  async getMaxPidOrder (employeeCategory, header) {
    try {
      // const {realm} = header;
      // const employee = await this.employeeOperationsRepository.getMaxPidOrder(employeeCategory, header);         
      // return employee;
      } catch (error) {
        throw error;
      }
  }

  async getPid (employeeCategory, header) {
    try {
      // const {realm} = header;
      // const category = await this.classificationService.getEmployeeCategory(employeeCategory, header);
      // if (!category || category?.length == 0) {
       
      //   throw new HttpException(
      //     {
      //       key: 'Employee Category not found',
      //       code: 1,
      //     },
      //     HttpStatus.NOT_FOUND,
      //   );
      // }  
      // let employeeCategoryStr = "";
      // category[0]?.code?.split("-")?.map((item) => {
      //    employeeCategoryStr += item;
      //   })
      // const maxPidEmployee =await this.employeeOperationsRepository.getMaxPidOrder(category[0]?.code, header);
      // if (!maxPidEmployee) {
      //   throw new HttpException(
      //     {
      //       key: 'Max pidOrder not found',
      //       code: 2,
      //     },
      //     HttpStatus.NOT_FOUND,
      //   );
      // }
      // let pidOrder;
      // let pid;

      // if (maxPidEmployee?.length == 0) {
      //   pidOrder = 1;
      //   pid = employeeCategoryStr + "0001";
      // }
      // else {
      //   pidOrder = maxPidEmployee[0]?.pidOrder+1;
      //   pid = employeeCategoryStr + String(maxPidEmployee[0]?.pidOrder+1).padStart(4, '0');
      // }

      // return {category, pidOrder, pid, employeeCategoryStr };

      } catch (error) {
        throw error;
      }
  }
}
