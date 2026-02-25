import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { UsersMainModel, UserModel, EmployeeModel, EmployeeMainModel, UserSummaryModel, 
  ImageModel, WorkSpaceMainModel, RequestTypeMainModel, VirtualRequestTypeModel, VirtualWorkSpaceModel,   EmployeeCategoryModel }
   from 'src/ogm/types/type-definition.ogm.GENERIC';



@Injectable()
export class UsersModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.USER,
    Neo4jLabelEnum.USER_MAIN,
    Neo4jLabelEnum.EMPLOYEE,
    Neo4jLabelEnum.EMPLOYEE_MAIN,
    "UserSummary",
    Neo4jLabelEnum.IMAGE,
    Neo4jLabelEnum.WORKSPACE_MAIN,
    Neo4jLabelEnum.REQUEST_TYPE_MAIN,
    Neo4jLabelEnum.REQUEST_TYPE_VIRTUAL,
    Neo4jLabelEnum.WORKSPACE_VIRTUAL,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY




  ];
  protected readonly modulePath = 'users';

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

   

   get userModel() {
    return this.getModel<UserModel>(Neo4jLabelEnum.USER);
   }
   get userSummaryModel() {
    return this.getModel<UserSummaryModel>("UserSummary");
   }
   get userMainModel() {
    return this.getModel<UsersMainModel>(Neo4jLabelEnum.USER_MAIN);
   }
   get employeeModel() {
    return this.getModel<EmployeeModel>(Neo4jLabelEnum.EMPLOYEE);
   }
   get employeeMainModel() {
    return this.getModel<EmployeeMainModel>(Neo4jLabelEnum.EMPLOYEE_MAIN);
   }

   get imageModel() {
    return this.getModel<ImageModel>(Neo4jLabelEnum.IMAGE);
   }
  

get  workSpaceMainModel() {
    return this.getModel<WorkSpaceMainModel>(Neo4jLabelEnum.WORKSPACE_MAIN);  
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
get employeeCategoryModel() {
    return this.getModel<EmployeeCategoryModel>(Neo4jLabelEnum.EMPLOYEE_CATEGORY);
   }



}
