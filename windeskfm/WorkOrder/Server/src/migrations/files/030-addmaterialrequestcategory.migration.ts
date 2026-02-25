import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { v4 as uuidv4 } from 'uuid';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { ClassificationModel, MaterialRequestCategoryEnModel, MaterialRequestCategoryModel, MaterialRequestCategoryTrModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

function generateUuid() {
  return uuidv4();
}

@Injectable()
@Migration({
  id: '030',
  name: 'addMaterialRequestCategory',
  description: 'AddMaterialRequestCategory',
  timestamp: '2026-02-03T14:47:09.480Z'
})
export class AddmaterialrequestcategoryMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}
   
  async up(): Promise<void> {
     let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
 
     const model = this.ogmService.OGM.model(Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY) as MaterialRequestCategoryModel;
     const model1 = this.ogmService.OGM.model(Neo4jLabelEnum.CLASSIFICATION) as ClassificationModel;
     const modelEN = this.ogmService.OGM.model(Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY_EN) as MaterialRequestCategoryEnModel;
     const modelTR = this.ogmService.OGM.model(Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY_TR) as MaterialRequestCategoryTrModel;
     
     const classificationNode = await model1.find({
      where: {
        realm_NOT: 'Signum' 
      },
      selectionSet: `{
          id
         realm
      }`
     });
     const realm = classificationNode?.[0]?.realm;
     
     //EN
     await model.create({
      input: [{
        canDelete:false,
        canDisplay:false,
        code: 'Fault',
        createdAt: currentDateTimeAsUTC,
        isActive:true,
        isDeleted:false,
        isCanceled:false,
        key: generateUuid(),
        language: 'en',
        name: 'Fault',
        trId: generateUuid(),
        updatedAt: currentDateTimeAsUTC,
        description: 'Fault',
        tag: ['Fault'],
        parentOfEn: {
          connectOrCreate: [{
            where: {
              node: {
                id:-1
              }
            },
            onCreate: {
              node: {
                canCopied: true,
                canDelete:false,
                isCanceled:false,
                isDeleted:false,
                isRoot: true,
                isActive:true,
                key: generateUuid(),
                language: 'en',
                name: 'Material Request Category',
                realm
              },
              edge: {isDeleted:false, isCanceled:false,
                  updatedAt: currentDateTimeAsUTC} 
            }
          }]
        }
      }]
     });

     const enNode = await modelEN.find({
      where: {
        realm, isDeleted: false, isCanceled: false, language: 'en' 
      },
      selectionSet: `{id}`
     });
     
      await model.create({
      input: [{
        canDelete:false,
        canDisplay:false,
        code: 'AdditionalSupport',
        createdAt: currentDateTimeAsUTC,
        isActive:true,
        isDeleted:false,
        isCanceled:false,
        key: generateUuid(),
        language: 'en',
        name: 'Additional Support',
        trId: generateUuid(),
        updatedAt: currentDateTimeAsUTC,
        description: 'Additional Support',
        tag: ['Additional Support'],
        parentOfEn: {
          connect: [{
            where: {
              node: {
                id: +enNode[0].id 
              }
            },
              edge: {isDeleted:false, isCanceled:false,
                  updatedAt: currentDateTimeAsUTC} 
            
          }]
        }
      }]
     });

     await model1.update({
       where: {
          id: +classificationNode[0].id
       },
       connect: {
          materialRequestCategoryEn: [{
            where: {
              node: {
                 id: +enNode[0].id 
              }
            },
            edge: {isDeleted:false, isCanceled:false}
          }]
       }

     });

     //TR

    await model.create({
      input: [{
        canDelete:false,
        canDisplay:false,
        code: 'Fault',
        createdAt: currentDateTimeAsUTC,
        isActive:true,
        isDeleted:false,
        isCanceled:false,
        key: generateUuid(),
        language: 'tr',
        name: 'Arıza',
        trId: generateUuid(),
        updatedAt: currentDateTimeAsUTC,
        description: 'Arıza',
        tag: ['Arıza'],
        parentOfTr: {
          connectOrCreate: [{
            where: {
              node: {
                id:-1
              }
            },
            onCreate: {
              node: {
                canCopied: true,
                canDelete:false,
                isCanceled:false,
                isDeleted:false,
                isRoot: true,
                isActive:true,
                key: generateUuid(),
                language: 'tr',
                name: 'Malzeme Talep Kategorisi',
                realm
              },
              edge: {isDeleted:false, isCanceled:false,
                  updatedAt: currentDateTimeAsUTC} 
            }
          }]
        }
      }]
     });

     const trNode = await modelTR.find({
      where: {
        realm, isDeleted: false, isCanceled: false, language: 'tr' 
      },
       selectionSet: `{id}`
     });
     
      await model.create({
      input: [{
        canDelete:false,
        canDisplay:false,
        code: 'AdditionalSupport',
        createdAt: currentDateTimeAsUTC,
        isActive:true,
        isDeleted:false,
        isCanceled:false,
        key: generateUuid(),
        language: 'tr',
        name: 'Ek Destek',
        trId: generateUuid(),
        updatedAt: currentDateTimeAsUTC,
        description: 'Ek Destek',
        tag: ['Ek Destek'],
        parentOfTr: {
          connect: [{
            where: {
              node: {
                id: +trNode[0].id 
              }
            },
           
              edge: {isDeleted:false, isCanceled:false,
                  updatedAt: currentDateTimeAsUTC} 
            
          }]
        }
      }]
     });

     await model1.update({
       where: {
          id: +classificationNode[0].id
       },
       connect: {
          materialRequestCategoryTr: [{
            where: {
              node: {
                 id: +trNode[0].id 
              }
            },
            edge: {isDeleted:false, isCanceled:false}
          }]
       }

     });
    
  }

  async down(): Promise<void> {

  }
}