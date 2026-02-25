import { ClassficationMainInterface } from "./classification.main.interface";
export interface classificationInterface<T> extends ClassficationMainInterface<T> {

  setIsActiveTrueOfClassificationAndItsChild(id:string, realm:string, language:string):any;
  setIsActiveFalseOfClassificationAndItsChild(id:string, realm:string, language:string):any;
  getClassificationByIsActiveStatus(realm: string,language: string): any;
  getClassificationsByLanguage(realm: string,language: string): any;
  getAClassificationByRealmAndLabelNameAndLanguage(realm: string,label: string[],language: string): any;
  addAClassificationFromExcel(file: Express.Multer.File, realm: string, language: string):any
  addAClassificationWithCodeFromExcel(file: Express.Multer.File, realm: string, language: string):any
  getNodeByClassificationLanguageRealmAndCode( classificationName:string, language:string,realm:string,code:string): any;
  getNodeByLanguageRealmAndCode(language: string, realm: string, code: string): any;
  checkExcelFile(file: Express.Multer.File):any;
  findOneNodeById(id:string, label:string[], realm:string, language:string):any;
  addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File, header: any)
  addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File, header)

  addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header);
  addOrUpdateHierarchicalClassification(file: Express.Multer.File, header);
  orderUpdate(checkItemsData: object[],  header): any;
}