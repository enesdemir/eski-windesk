import { Injectable, Inject, Logger, forwardRef } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j';

import * as moment from 'moment';

import { v4 as uuidv4 } from 'uuid';

import { I18nService } from 'nestjs-i18n';

import { OgmService } from 'src/ogm/ogm.service';

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { EmployeeOperationsInterface } from 'src/common/interface/employeeOperations.interface';
import { Employee } from '../entities/employee-operations.entity';
import { EmployeeOperationsModelClass } from '../model/employee-operations.model';

import { SortDirection } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class EmployeeOperationsRepository
  extends EmployeeOperationsModelClass
  implements EmployeeOperationsInterface<Employee>
{
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly i18n: I18nService,
    private readonly configService: ConfigService,
    public readonly httpService: HttpRequestHandler,
    public readonly configservice: ConfigService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(employeeInput, category, header) {
    try {
      // const {realm, user, authorization, language} = header;
      // const {employeePropsInput} = employeeInput;
      // const categories = category?.map((item) => {
      //   return item?.id;
      // });
      // const employeeEntity = new Employee()
      // let combinedInput = assignDtoPropToEntity(employeeEntity, employeePropsInput);
      // const employee = await this.employeeModel.create({
      //   input: [{
      //     ...combinedInput,
      //     parentOfEmployee: {
      //      connect: {
      //       where: {
      //         node: {
      //           realm, isDeleted: false,
      //         }
      //       },
      //       edge: {isDeleted:false, }
      //      }
      //     },
      //     emplooyeCategory: {
      //       connect: [{
      //         where: {
      //           node: {
      //              isDeleted:false,   isActive:true, id_IN: categories
      //         }
      //       },
      //       edge: {isDeleted:false, }
      //      }]
      //     }
      //   }]
      // });
      // return employee;
    } catch (error) {
      console.log(error);
    }
  }
  async getMaxPidOrder(employeeCategory, header) {
    try {
      // const {realm} = header;
      // const employee = await this.userModel.find({
      //     selectionSet: `
      //       {
      //         pidOrder
      //       }
      //     `,
      //     options: {
      //       sort: [
      //         {
      //           pidOrder: SortDirection.Desc
      //         }
      //       ]
      //     },
      //     where: {
      //       isDeleted: false,
      //       employeCatergoriesConnection_SOME: {
      //         node: {
      //           isDeleted: false,
      //           code: employeeCategory,
      //           // trParentOfEmployeeCategoryConnection: {
      //           //   node: {
      //           //     isDeleted: false,
      //           //     realm
      //           //   },
      //           //   edge: {
      //           //     isDeleted: false
      //           //   }
      //           // }
      //         },
      //         edge: {
      //           isDeleted: false
      //         }
      //       },
      //       parentOfUserConnection: {
      //         edge: {
      //           isDeleted: false
      //         },
      //         node: {
      //           isDeleted: false,
      //           realm
      //         }
      //       }
      //     }
      // });
      // return employee;
    } catch (error) {
      throw error;
    }
  }
}
