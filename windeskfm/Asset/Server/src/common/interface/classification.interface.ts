import { IdentifierLabelDto } from "../commonDto/identifier.label.dto";
import { GeciciInterface } from "./gecici.interface";

export interface classificationInterface<T>  {
  findOneFirstLevelByRealm(label: string, header): any,
  findOneByRealm(header):any,
  update(idLabel: IdentifierLabelDto, data: T | any, header): any;
  create(data: T | any, header): any;
  delete(idLabel: IdentifierLabelDto, header): any;
  findOneNodeByKey(keyLabel:IdentifierLabelDto ,header): any;
  changeNodeBranch(id: string, label: string[], target_parent_id: string, target_parent_label: string[],  header): any;
  setIsActiveTrueOfClassificationAndItsChild(idLabel:IdentifierLabelDto, header):any;
  setIsActiveFalseOfClassificationAndItsChild(idLabel:IdentifierLabelDto, header):any;
  getClassificationByIsActiveStatus(header): any;
  getClassificationsByLanguage(header): any;
  getAClassificationByRealmAndLabelNameAndLanguage(labelName: string,header): any;
  addAClassificationFromExcel(file: Express.Multer.File, header):any
  addAClassificationWithCodeFromExcel(file: Express.Multer.File,header):any
  getNodeByClassificationLanguageRealmAndCode( classificationName:string, code:string,header): any;
  getNodeByLanguageRealmAndCode( code: string,header): any;
  checkExcelFile(file: Express.Multer.File):any
  getClassificationsRootByLabel(label:string, header)

  addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File,language:string, header)
  addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File, header)

  addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header);
  addOrUpdateHierarchicalClassification(file: Express.Multer.File, header);
  orderUpdate(checkItemsData: object[],  header): any;
  
}