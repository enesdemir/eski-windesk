import { ExportExcelDtoForSystem } from "sgnm-neo4j-excel/dist/dtos/export-import.dtos";
import { MainHeaderInterface, MainHeaderInterfaceWithToken, UserInformationInterface } from "sgnm-neo4j-excel/dist/interfaces/header.interface";
import { PaginationParams } from "../commonDto/pagination.dto";
import { NewSystem } from "../../systems/dto/new.system.dto";
import { SystemGetDto } from "src/systems/dto/get-multiple-system.dto";


export interface SystemsInterface<T> {
  update(id: string, data: T | any, header,files?:any): any;
  create(data: T | any, header): any;
  findRootByRealm(header): any;
  delete(id: string, header): any;
  findByKey(key: string, header): any;
  findOneNodeById(id: string, header): any;
  findTypesIncludedBySystem(key: string, header, params: PaginationParams): any;

  getSystemsExcel(res,body:ExportExcelDtoForSystem,header:UserInformationInterface);
  addSystemWithCobie(file: Express.Multer.File, header:MainHeaderInterface);

  createNew(data:T | NewSystem, header:MainHeaderInterfaceWithToken,files?:any):any

  multipleGet(data:SystemGetDto,header)
  findWithLimitedIdSearchString(header,searchIdDto, neo4jQuery, searchString)
  findWithSearchStringByColumnLimitedById(
    searchDto,
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType,
  )
}
