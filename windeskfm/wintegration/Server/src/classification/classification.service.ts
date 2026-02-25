import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { Span, OtelMethodCounter } from 'nestjs-otel';
import { BaseGraphDatabaseInterfaceRepository } from '@signumtte/ifmcommon';

import { classificationInterface } from 'src/common/interface/classification.interface';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

@Injectable()
export class ClassificationService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION)
    private readonly classificationRepository: classificationInterface<any>,
  ) {}

  @Span('Classification - create')
  @OtelMethodCounter()
  async create(createClassificationDto: CreateClassificationDto, header) {
    return await this.classificationRepository.create(createClassificationDto, header);
  }

  @Span('Classification - findOne')
  @OtelMethodCounter()
  async findOne(header) {
    //checkObjectIddİsValid(id);
    
    return await this.classificationRepository.findOneByRealm(header);
  }

  @Span('Classification - update')
  @OtelMethodCounter()
  async update(idLabel: IdentifierLabelDto, updateClassificationDto: UpdateClassificationDto, header) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.update(idLabel, updateClassificationDto, header);
  }

  @Span('Classification - remove')
  @OtelMethodCounter()
  async remove(idLabel: IdentifierLabelDto, header) {
    return await this.classificationRepository.delete(idLabel, header);
  }

  @Span('Classification - changeNodeBranch')
  @OtelMethodCounter()
  async changeNodeBranch(identifier: string, label: string[], identifier_target: string, label_target: string[], header) {
    return await this.classificationRepository.changeNodeBranch(identifier, label, identifier_target, label_target, header);
  }

  @Span('Classification - findOneNode')
  @OtelMethodCounter()
  async findOneNode(keyLabel: IdentifierLabelDto, header) {
    //checkObjectIddİsValid(id);
    return await this.classificationRepository.findOneNodeByKey(keyLabel, header);
  }

  @Span('Classification - setIsActiveTrueOfClassificationAndItsChild')
  @OtelMethodCounter()
  async setIsActiveTrueOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header){
    return await this.classificationRepository.setIsActiveTrueOfClassificationAndItsChild(idLabel, header);
  }


  @Span('Classification - setIsActiveFalseOfClassificationAndItsChild')
  @OtelMethodCounter()
  async setIsActiveFalseOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header){
    return await this.classificationRepository.setIsActiveFalseOfClassificationAndItsChild(idLabel, header);
  }
   
  @Span('Classification - getClassificationByIsActiveStatus')
  @OtelMethodCounter()
  async getClassificationByIsActiveStatus(header){
    return await this.classificationRepository.getClassificationByIsActiveStatus(header);
  }

  @Span('Classification - getClassificationsByLanguage')
  @OtelMethodCounter()
  async getClassificationsByLanguage(header){
    return await this.classificationRepository.getClassificationsByLanguage(header);
  }
  
  @Span('Classification - getAClassificationByRealmAndLabelNameAndLanguage')
  @OtelMethodCounter()
  async getAClassificationByRealmAndLabelNameAndLanguage(labelName: string,header){
    return await this.classificationRepository.getAClassificationByRealmAndLabelNameAndLanguage(labelName, header);
  }
  
  @Span('Classification - addAClassificationFromExcel')
  @OtelMethodCounter()
  async addAClassificationFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addAClassificationFromExcel(file, header);
  }

  @Span('Classification - addAClassificationWithCodeFromExcel')
  @OtelMethodCounter()
  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, header){
    return await this.classificationRepository.addAClassificationWithCodeFromExcel(file, header);
  }

  @Span('Classification - getNodeByClassificationLanguageRealmAndCode')
  @OtelMethodCounter()
  async getNodeByClassificationLanguageRealmAndCode( classificationName:string, header,code:string){
    return await this.classificationRepository.getNodeByClassificationLanguageRealmAndCode( classificationName, header,code);
  }

  @Span('Classification - getNodeByLanguageRealmAndCode')
  @OtelMethodCounter()
  async getNodeByLanguageRealmAndCode(header, code: string) {
    return await this.classificationRepository.getNodeByLanguageRealmAndCode(header, code);
  }

  @Span('Classification - checkExcelFile')
  @OtelMethodCounter()
  async checkExcelFile(file: Express.Multer.File) {
    return await this.classificationRepository.checkExcelFile(file);
  }

  @Span('Classification - findOneFirstLevel')
  @OtelMethodCounter()
  findOneFirstLevel(label: string, header) {
    return this.classificationRepository.findOneFirstLevelByRealm(label, header);
  }
  
  @Span('Classification - addAClassificationWithCodeFromExcelForSAP')
  @OtelMethodCounter()
  addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File,header){
    return this.classificationRepository.addAClassificationWithCodeFromExcelForSAP(file,header);
  }

  @Span('Classification - addAClassificationWithThreeDigitCodeFromExcel')
  @OtelMethodCounter()
  addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File,header){
    return this.classificationRepository.addAClassificationWithThreeDigitCodeFromExcel(file,header);
  }
}
