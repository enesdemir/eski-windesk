import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { EmployeeMainModel, EmployeeModel, UsersMainModel, UserModel, WorkSpaceMainModel, RequestTypeMainModel } from 'src/ogm/types/type-definition.ogm.GENERIC';



@Injectable()
export class EmployeeOperationsModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.EMPLOYEE,
    Neo4jLabelEnum.EMPLOYEE_MAIN,
    Neo4jLabelEnum.USER,
    Neo4jLabelEnum.USER_MAIN,
    Neo4jLabelEnum.WORKSPACE_MAIN,
    Neo4jLabelEnum.REQUEST_TYPE_MAIN
  ];
  protected readonly modulePath = 'employee-operations';

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

   
   get employeeModel() {
    return this.getModel<EmployeeModel>(Neo4jLabelEnum.EMPLOYEE);
   }
   get employeeMainModel() {
    return this.getModel<EmployeeMainModel>(Neo4jLabelEnum.EMPLOYEE_MAIN);
   }
   get userModel() {
    return this.getModel<UserModel>(Neo4jLabelEnum.USER);
   }
   get userMainModel() {
    return this.getModel<UsersMainModel>(Neo4jLabelEnum.USER_MAIN);
   }
   get  workSpaceMainModel() {
       return this.getModel<WorkSpaceMainModel>(Neo4jLabelEnum.WORKSPACE_MAIN);  
   }
   
   get  requestTypeMainModel() {
     return this.getModel<RequestTypeMainModel>(Neo4jLabelEnum.REQUEST_TYPE_MAIN);
   }
  
}
