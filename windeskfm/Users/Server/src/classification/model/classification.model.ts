import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';

import {

  EmployeeCategoryMainModel,
  EmployeeCategoryTrModel,
  EmployeeCategoryEnModel,
  EmployeeCategoryModel,
  ClassificationModel,


  

} 
  from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class ClassificationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [

    Neo4jLabelEnum.EMPLOYEE_CATEGORY_MAIN,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY_TR,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY_EN,
    Neo4jLabelEnum.EMPLOYEE_CATEGORY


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
   get classificationModel() {
    return this.getModel<ClassificationModel>(Neo4jLabelEnum.CLASSIFICATION);
   }
}
