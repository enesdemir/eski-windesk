import { OtherSystemVirtualNodeDto } from "src/classification/dto/otherSystem.virtualNode.dto";
import { IdentifierLabelDto } from "../commonDto/identifier.label.dto";
import { GeciciInterface } from "./gecici.interface";

export interface classificationInterface<T>  {
  findOneFirstLevelByRealm(label: string, header): any,
  findOneByRealm(header):any,
  update(idLabel: IdentifierLabelDto, data: T | any, header): any;
  create(data: T | any, header): any;
  delete(id: string,label:string[], realm:string, language:string): any;
  findOneNodeByKey(keyLabel:IdentifierLabelDto ,header): any;
  changeNodeBranch(id: string, label: string[], target_parent_id: string, target_parent_label: string[],  header): any;
  setIsActiveTrueOfClassificationAndItsChild(idLabel:IdentifierLabelDto, header):any;
  setIsActiveFalseOfClassificationAndItsChild(idLabel:IdentifierLabelDto, header):any;
  getClassificationByIsActiveStatus(header): any;
  getClassificationsByLanguage(header): any;
  getAClassificationByRealmAndLabelNameAndLanguage(data: T | any , header): any;
  getRequestTypeWithTaskCount(header): any;
  addAClassificationFromExcel(file: Express.Multer.File, header):any
  addAClassificationWithCodeFromExcel(file: Express.Multer.File,header):any
  getNodeByClassificationLanguageRealmAndCode( classificationName:string, code:string,header): any;
  getNodeByLanguageRealmAndCode( code: string,header): any;
  checkExcelFile(file: Express.Multer.File):any
  getClassificationsRootByLabel(label:string, header)

  addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File, header)
  addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File, header)

  addOtherSystemVirtualNodeToClassification(addVirtualNodeClassificationDto: OtherSystemVirtualNodeDto, header)
  getSubGraphOfANode(mainNodeLabel:string, childrenLabel: string, header)

  //////////// OGM //////////////////////
  getEmployeeCategory(code, header);
  getEmployeeStatu(code, header);
  orderUpdate(checkItemsData: object[],  header): any;
}