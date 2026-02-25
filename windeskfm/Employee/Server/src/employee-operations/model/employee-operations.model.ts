import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { EmployeeCardModel, EmployeeMainModel, EmployeeModel, EmployeeStatuModel, RequestTypeMainModel, UserModel, VirtualRequestTypeModel, VirtualWorkSpaceModel, WorkSpaceMainModel, CompanyModel } from 'src/ogm/types/type-definition.ogm.GENERIC';



@Injectable()
export class EmployeeOperationsModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.EMPLOYEE,
    Neo4jLabelEnum.EMPLOYEE_MAIN,
    Neo4jLabelEnum.USER,
    Neo4jLabelEnum.EMPLOYEE_CARD,
    Neo4jLabelEnum.EMPLOYEE_STATU,
    Neo4jLabelEnum.COMPANY,
    Neo4jLabelEnum.WORK_SPACE_MAIN,
    Neo4jLabelEnum.REQUEST_TYPE_MAIN,
    Neo4jLabelEnum.REQUEST_TYPE_VIRTUAL,
    Neo4jLabelEnum.WORKSPACE_VIRTUAL,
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

   get employeeCardModel(){
    return this.getModel<EmployeeCardModel>(Neo4jLabelEnum.EMPLOYEE_CARD);
   }
  
   get employeeStatuModel() {
       return this.getModel<EmployeeStatuModel>(Neo4jLabelEnum.EMPLOYEE_STATU);
      }

   get  workSpaceMainModel() {
          return this.getModel<WorkSpaceMainModel>(Neo4jLabelEnum.WORK_SPACE_MAIN);  
      }
   
   get  requestTypeMainModel() {
        return this.getModel<RequestTypeMainModel>(Neo4jLabelEnum.REQUEST_TYPE_MAIN);
   }
   get  virtualRequestTypeModel() {
          return this.getModel<VirtualRequestTypeModel>(Neo4jLabelEnum.REQUEST_TYPE_VIRTUAL);
   }         
   get  virtualWorkspaceModel() {
    return this.getModel<VirtualWorkSpaceModel>(Neo4jLabelEnum.WORKSPACE_VIRTUAL);
  }

   get companyModel() {
    return this.getModel<CompanyModel>(Neo4jLabelEnum.COMPANY);
   }
}
