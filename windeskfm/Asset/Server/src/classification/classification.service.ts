import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { BaseGraphDatabaseInterfaceRepository } from '@signumtte/ifmcommon';

import { classificationInterface } from 'src/common/interface/classification.interface';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

@Injectable()
export class ClassificationService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION)
    private readonly classificationRepository: classificationInterface<any>,
  ) {}

  async create(createClassificationDto: CreateClassificationDto, header) {
    return await this.classificationRepository.create(createClassificationDto, header);
  }


  async getClassificationsRootByLabel(label:string, header) {
    return await this.classificationRepository.getClassificationsRootByLabel(label, header);
  }

  async findOne(header) {  
    return await this.classificationRepository.findOneByRealm(header);
  }

  async update(idLabel: IdentifierLabelDto, updateClassificationDto: UpdateClassificationDto, header) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.update(idLabel, updateClassificationDto, header);
  }

  async remove(idLabel: IdentifierLabelDto, header) {
    return await this.classificationRepository.delete(idLabel, header);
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
  
  async getAClassificationByRealmAndLabelNameAndLanguage(labelName: string,header){
    return await this.classificationRepository.getAClassificationByRealmAndLabelNameAndLanguage(labelName, header);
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

  async findOneFirstLevel(label: string, header) {
    return await this.classificationRepository.findOneFirstLevelByRealm(label, header);
  }

  async addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File,header){
    return await this.classificationRepository.addAClassificationWithCodeFromExcelForSAP(file,header);
  }

  async addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File,language,header){
    return await this.classificationRepository.addAClassificationWithThreeDigitCodeFromExcel(file,language,header);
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
}
