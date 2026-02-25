
import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';

import {
  ClassificationModel,
  EmployeeCategoryMainModel,
  EmployeeCategoryTrModel,
  EmployeeCategoryEnModel,
  EmployeeCategoryModel,
  EmployeeStatuEnModel,
  EmployeeStatuTrModel,
  EmployeeStatuArModel,
  EmployeeStatuModel,

} 
  from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class ClassificationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.CLASSIFICATION,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY_MAIN,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY_TR,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY_EN,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY,
    
    Neo4jLabelEnum.EMPLOYEE_STATU_TR,
    Neo4jLabelEnum.EMPLOYEE_STATU_EN,
    Neo4jLabelEnum.EMPLOYEE_STATU_AR,
    Neo4jLabelEnum.EMPLOYEE_STATU,
  ];
  protected readonly modulePath = 'classification';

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

   
   get employeeCategoryMainModel() {
    return this.getModel<EmployeeCategoryMainModel>(Neo4jLabelEnum.EMPLOYEE_CATEGORY_MAIN);
   }
   get employeeCategoryTrModel() {
    return this.getModel<EmployeeCategoryTrModel>(Neo4jLabelEnum.EMPLOYEE_CATEGORY_TR);
   }
   get employeeCategoryEnModel() {
    return this.getModel<EmployeeCategoryEnModel>(Neo4jLabelEnum.EMPLOYEE_CATEGORY_EN);
   }
   get employeeCategoryModel() {
    return this.getModel<EmployeeCategoryModel>(Neo4jLabelEnum.EMPLOYEE_CATEGORY);
   }
  
   get employeeStatuTrModel() {
    return this.getModel<EmployeeStatuTrModel>(Neo4jLabelEnum.EMPLOYEE_STATU_TR);
   }
   get employeeStatuEnModel() {
    return this.getModel<EmployeeStatuEnModel>(Neo4jLabelEnum.EMPLOYEE_STATU_EN);
   }
   get employeeStatuArModel() {
    return this.getModel<EmployeeStatuArModel>(Neo4jLabelEnum.EMPLOYEE_STATU_AR);
   }
   get employeeStatuModel() {
    return this.getModel<EmployeeStatuModel>(Neo4jLabelEnum.EMPLOYEE_STATU);
   }
}
