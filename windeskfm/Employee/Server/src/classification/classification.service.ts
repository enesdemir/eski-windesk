import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { BaseGraphDatabaseInterfaceRepository } from '@signumtte/ifmcommon';

import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';
import { OtherSystemVirtualNodeDto } from './dto/otherSystem.virtualNode.dto';
import { ClassificationRepository } from './repositories/classification.repository';
import { classificationInterface } from 'src/common/interface/classification.interface';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Injectable()
export class ClassificationService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION)
    private readonly classificationRepository: classificationInterface<any>,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
    //private readonly classificationRepository: ClassificationRepository,
  ) {}

  /////////////////////////// OGM  ////////////////////////////////////////////////////////////
  async getEmployeeCategory(code, header) {
    try {
      const {realm, user, authorization} = header;
      // const category = await this.classificationRepository.getEmployeeCategory(code, header);
      let userService = await this.configService.get('USER_CLASSIFICATION_URL');
      const category=  await this.httpService.get( `${userService}/employeeCategory/` + code,{ authorization })
      return category;
    }
    catch(error) {
      throw error;
    }

  }

  async getEmployeeStatu(code, header) {
    try {
      const {realm, user, authorization} = header;
      const statu = await this.classificationRepository.getEmployeeStatu(code, header);

      return statu;
    }
    catch(error) {
      throw error;
    }

  }
  /////////////////////////// OGM SONU ////////////////////////////////////////////////////////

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


  async remove(id: string, label:string[],realm: string, language: string) {
    return await this.classificationRepository.delete(id,label, realm, language);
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


  async getAClassificationByRealmAndLabelNameAndLanguage(labelCodeDto: LabelCodeDto,header){
    return await this.classificationRepository.getAClassificationByRealmAndLabelNameAndLanguage(labelCodeDto, header);
  }


  async getRequestTypeWithTaskCount(header){
    return await this.classificationRepository.getRequestTypeWithTaskCount(header);
  }


  async addAClassificationFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addAClassificationFromExcel(file, header);
  }


  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addAClassificationWithCodeFromExcel(file, header);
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
        where: {code_IN: code , isDeleted:false},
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
  async getSubGraphOfANode(mainNodeLabel:string, childrenLabel: string, header) {
    return await this.classificationRepository.getSubGraphOfANode(mainNodeLabel, childrenLabel, header);
  }

  async orderUpdate(checkItemsData: object[], header) {
    return await this.classificationRepository.orderUpdate(checkItemsData, header);
  }
}

