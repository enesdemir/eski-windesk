import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { BaseGraphDatabaseInterfaceRepository } from '@signumtte/ifmcommon';

import { classificationInterface } from 'src/common/interface/classification.interface';
import { LabelDto } from 'src/common/commonDto/label.dto';

@Injectable()
export class ClassificationService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION)
    private readonly classificationRepository: classificationInterface<any>,
  ) {}

  async create(createClassificationDto: CreateClassificationDto, realm, language) {
    return await this.classificationRepository.create(createClassificationDto, realm, language);
  }

  async findOne(realm: string, language: string) {
    //checkObjectIddİsValid(id);

    return await this.classificationRepository.findOneByRealm(realm, language);
  }

  async update(id: string,label:string[], updateClassificationDto: UpdateClassificationDto, realm:string, language:string) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.update(id,label, updateClassificationDto, realm, language);
  }

  async remove(id: string, label:string[],realm: string, language: string) {
    return await this.classificationRepository.delete(id,label, realm, language);
  }

  async changeNodeBranch(id: string, target_parent_id: string,label:string[],labelTarget:string[], realm: string, language: string) {
    return await this.classificationRepository.changeNodeBranch(id, target_parent_id,label,labelTarget, realm, language);
  }

  async findOneNode(key: string,label:string[], realm: string, language: string) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.findOneNodeByKey(key,label, realm, language);
  }

  async setIsActiveTrueOfClassificationAndItsChild(id:string, realm: string, language: string){
    return await this.classificationRepository.setIsActiveTrueOfClassificationAndItsChild(id, realm, language);
  }


  async setIsActiveFalseOfClassificationAndItsChild(id:string, realm: string, language: string){
    return await this.classificationRepository.setIsActiveFalseOfClassificationAndItsChild(id, realm, language);
  }

  async getClassificationByIsActiveStatus(realm: string,language: string){
    return await this.classificationRepository.getClassificationByIsActiveStatus(realm,language);
  }

  async getClassificationsByLanguage(realm:string, language:string){
    return await this.classificationRepository.getClassificationsByLanguage(realm, language);
  }

  async getAClassificationByRealmAndLabelNameAndLanguage(realm: string, label: string[],language: string){
    return await this.classificationRepository.getAClassificationByRealmAndLabelNameAndLanguage(realm,label, language);
  }

  async addAClassificationFromExcel(file: Express.Multer.File, realm: string, language: string){
    return await this.classificationRepository.addAClassificationFromExcel(file, realm, language);
  }

  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, realm: string, language: string){
    return await this.classificationRepository.addAClassificationWithCodeFromExcel(file, realm, language);
  }

  async getNodeByClassificationLanguageRealmAndCode( classificationName:string, language:string,realm:string,code:string){
    return await this.classificationRepository.getNodeByClassificationLanguageRealmAndCode( classificationName, language,realm,code);
  }

  async getNodeByLanguageRealmAndCode(language: string, realm: string, code: string) {
    return await this.classificationRepository.getNodeByLanguageRealmAndCode(language, realm, code);
  }

  async checkExcelFile(file: Express.Multer.File) {
    return await this.classificationRepository.checkExcelFile(file);
  }

  async findOneFirstLevel(label: string[], realm: string, language: string) {
    return await this.classificationRepository.findOneFirstLevelByRealm(label, realm, language);
  }

  async findOneNodeById(id: string, label: string[], realm: string, language: string) {
    return await this.classificationRepository.findOneNodeById(id, label, realm, language);
  }

  async addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File,header){
    return await this.classificationRepository.addAClassificationWithThreeDigitCodeFromExcel(file,header);
  }

  async addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File,header){
    return await this.classificationRepository.addAClassificationWithCodeFromExcelForSAP(file,header);
  }

  async addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addOrUpdateClassificationWithCodeFromExcel(file, header);
  }

  async addOrUpdateHierarchicalClassification(file: Express.Multer.File, header){
    return await this.classificationRepository.addOrUpdateHierarchicalClassification(file, header);
  }
  async orderUpdate(checkItemsData: object[], header) {
    return await this.classificationRepository.orderUpdate(checkItemsData, header);
  }

}
