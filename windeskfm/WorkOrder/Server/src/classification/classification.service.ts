import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { BaseGraphDatabaseInterfaceRepository } from '@signumtte/ifmcommon';

import { classificationInterface } from 'src/common/interface/classification.interface';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';
import { OtherSystemVirtualNodeDto } from './dto/otherSystem.virtualNode.dto';
import { LabelCodesDto } from './dto/label-codes.dto';
import { ClassificationRepository } from './repositories/classification.repository';

@Injectable()
export class ClassificationService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION)
    //private readonly classificationRepository: classificationInterface<any>,
    private readonly classificationRepository: ClassificationRepository,
  ) {}


  async create(createClassificationDto: CreateClassificationDto, header) {
    return await this.classificationRepository.create(createClassificationDto, header);
  }


  async getClassificationsRootByLabel(label:string, header) {
    return await this.classificationRepository.getClassificationsRootByLabel(label, header);
  }


  async findOne(header) {
    //checkObjectIddİsValid(id);
    
    return await this.classificationRepository.findOneByRealm(header);
  }


  async update(idLabel: IdentifierLabelDto, updateClassificationDto: UpdateClassificationDto, header) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.update(idLabel, updateClassificationDto, header);
  }


  async remove(id: string, label:string[],realm: string, language: string, authorization) {
    return await this.classificationRepository.delete(id,label, realm, language,authorization);
  }


  async changeNodeBranch(identifier: string, label: string[], identifier_target: string, label_target: string[], header) {
    return await this.classificationRepository.changeNodeBranch(identifier, label, identifier_target, label_target, header);
  }


  async findOneNode(keyLabel: IdentifierLabelDto, header) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.findOneNodeByKey(keyLabel, header);
  }


  async setIsActiveTrueOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header){
    return await this.classificationRepository.setIsActiveTrueOfClassificationAndItsChild(idLabel, header);
  }



  async setIsActiveFalseOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header){
    return await this.classificationRepository.setIsActiveFalseOfClassificationAndItsChild(idLabel, header);
  }
   

  async getClassificationByIsActiveStatus(header){
    return await this.classificationRepository.getClassificationByIsActiveStatus(header);
  }


  async getClassificationsByLanguage(header){
    return await this.classificationRepository.getClassificationsByLanguage(header);
  }
  

  async getAClassificationByRealmAndLabelNameAndLanguage(labelCodeDto: LabelCodeDto,header, roles?:any){
    return await this.classificationRepository.getAClassificationByRealmAndLabelNameAndLanguage(labelCodeDto, header, roles);
  }


  async getRequestTypeWithTaskCount(header){
    return await this.classificationRepository.getRequestTypeWithTaskCount(header);
  }
  

  async addAClassificationFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addAClassificationFromExcel(file, header);
  }


  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, realm: string, language: string){
    return await this.classificationRepository.addAClassificationWithCodeFromExcel(file, realm, language);
  }


  async getNodeByClassificationLanguageRealmAndCode( classificationName:string, header,code:string){
    return await this.classificationRepository.getNodeByClassificationLanguageRealmAndCode( classificationName, header,code);
  }


  async getNodeByLanguageRealmAndCode(header, code: string) {
    return await this.classificationRepository.getNodeByLanguageRealmAndCode(header, code);
  }


  async checkExcelFile(file: Express.Multer.File) {
    return await this.classificationRepository.checkExcelFile(file);
  }


  findOneFirstLevel(label: string, header) {
    return this.classificationRepository.findOneFirstLevelByRealm(label, header);
  }
  

  addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File,header){
    return this.classificationRepository.addAClassificationWithCodeFromExcelForSAP(file,header);
  }


  addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File,header){
    return this.classificationRepository.addAClassificationWithThreeDigitCodeFromExcel(file,header);
  }
  
 
  addOtherSystemVirtualNodeToClassification(addVirtualNodeClassificationDto: OtherSystemVirtualNodeDto, header) {

      return this.classificationRepository.addOtherSystemVirtualNodeToClassification(addVirtualNodeClassificationDto, header);
    
  }


  ////////////////////////////////////////////////////////  OGM  ////////////////////////////////////////////////////////////////////////

  /*
     return trusted dpended on realm classification ids
  */
  async getTrustedClassification(header, classificationLabel, code) {
    try {
      let {realm}  = header;
      let trustedPropName ='';
      let trustedPropNameArray = classificationLabel.split('');
      trustedPropNameArray[0] = trustedPropNameArray[0].toUpperCase();
      trustedPropNameArray?.forEach((letter) => {
        trustedPropName += letter;
      } )

      const trustedClassificationIds = await  this.classificationRepository[classificationLabel+"Model"].find({ 
        selectionSet: `
        { 
    
          trusted${trustedPropName+'1'} (realm: "${realm}")
          trusted${trustedPropName+'2'} (realm: "${realm}")

         
        }
        `,
        where: {code_IN: code , isCanceled:false, isDeleted:false},
      }); 
     
     if (trustedClassificationIds?.length > 0) {
      let result = [];
           

      trustedClassificationIds?.forEach((value) => {
        if (value['trusted'+trustedPropName+'1']?.length > 0) {
          value['trusted'+trustedPropName+'1']["forEach"]((element) => {
            result.push(element);
          })
        };
        if (value['trusted'+trustedPropName+'2']?.length > 0) {
          value['trusted'+trustedPropName+'2']["forEach"]((element) => {
            result.push(element);
          })
        }
      })     
      let mySet = new Set(result); 
      let myArray = Array.from(mySet);
      return myArray;
     }

     return undefined;
      
    } catch (e) {
      throw e;
    }
  }

  async getClassificationNodesUp(header, mainModelName:string, code:string) {
    return await this.classificationRepository.getClassificationNodesUp(header, mainModelName, code);
  }

  async addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header) {
    return await this.classificationRepository.addOrUpdateClassificationWithCodeFromExcel(file, header);
  }

  async addOrUpdateHierarchicalClassification(file: Express.Multer.File, header) {
    return await this.classificationRepository.addOrUpdateHierarchicalClassification(file, header);
  }

  async orderUpdate(checkItemsData: object[] , header) {
    return await this.classificationRepository.orderUpdate(checkItemsData, header);
  }

  async searchIssueRequestTypesUsingFulltext(searchString: string, limit: number, header) {
    return await this.classificationRepository.searchIssueRequestTypesUsingFulltext(searchString, limit, header);
  }

   async updatePenaltyClassifications(penaltyData: object[] , header) {
    return await this.classificationRepository.updatePenaltyClassifications(penaltyData, header);
  } 

  async getParentsOfAClassification(header, code: string, label) {
     return await this.classificationRepository.getParentsOfAClassification(header, code, label);
  } 

  async getClassicationIdsCodes(code, header) {
       return await this.classificationRepository.getClassicationIdsCodes(code, header)
  }

  async getChildrenByLabelAndCodes(labelCodesDto: LabelCodesDto, header) {
    return await this.classificationRepository.getChildrenByLabelAndCodes(labelCodesDto, header);
  }
  
} 


