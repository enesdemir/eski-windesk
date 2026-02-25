import { ExportExcelDto } from "sgnm-neo4j-excel/dist/dtos/export-import.dtos";



export interface MainHeaderInterface {
  realm:string;
}
export interface HeaderInterface extends MainHeaderInterface {
  language: string;
  
}
export interface ExcelImportExportInterface<T> {

    getSpacesByBuilding(realm:string,buildingKey:string,language: string):any
    getZonesByBuilding(realm:string,buildingKey:string,language: string):any
    getJointSpacesByBuilding(realm:string,buildingKey:string,language: string):any

    
    getSpacesAnExcelFile(body:ExportExcelDto ,header:HeaderInterface)
    getZonesAnExcelFile(body:ExportExcelDto ,header:HeaderInterface)
    getJointSpacesAnExcelFile(body:ExportExcelDto ,header:HeaderInterface)
    //getContactByRealmAndByLanguage(res,header:MainHeaderInterface,language:string)

    
    //getContactByRealmAndByLanguageTrial(res:any,header:string)


    addBuildingWithCobie(file: Express.Multer.File,header:MainHeaderInterface)
    addFloorsToBuilding(file: Express.Multer.File, header:MainHeaderInterface ,buildingKey: string)
    addSpacesToBuilding( file: Express.Multer.File, header:MainHeaderInterface, buildingKey: string)
    addZonesToBuilding( file: Express.Multer.File,header:MainHeaderInterface,buildingKey: string)

    addContacts( file: Express.Multer.File,header:MainHeaderInterface);

    addTypesWithCobie(file: Express.Multer.File,header:MainHeaderInterface)
    addComponentsWithCobie(file: Express.Multer.File,header:MainHeaderInterface)
    addSystemWithCobie(file: Express.Multer.File,header:MainHeaderInterface)


    createCypherForClassification(realm:string,classificationLabel:string,categoryCode:string,nodeName:string,classificationParentPlaceholder:string,classificationChildrenPlaceholder:string,relationName:string)
    keyGenerate();
    getZoneFromDb(buildingKey:string,data:string[]);
  }
  