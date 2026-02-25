import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { CreateBlockMaterialDto } from 'src/sap/dto/create.block.material.dto';
import { CreateMaterialDto, TypeGetDto, TypeGetObject } from 'src/sap/dto/create.material.dto';
import { CreateResourceTypeDto } from 'src/sap/dto/create.resource.type.dto';
import { CreateSpareTypeDto } from 'src/sap/dto/create.spare.type.dto';
import { Data } from 'src/sap/dto/create.structure.dto';
import { MaterialConsumptionDto } from 'src/sap/dto/material.consumption.dto';
import { SapResponseDto } from 'src/sap/dto/sap.response.dto';
import {
  AlertClearDto,
  AlertStatusDto,
  ComponentSuppressionDto,
  WoIdDto,
  WoUpdateStatusDto,
} from 'src/siemens/dto/create.siemens.dto';
import { CreateYYSAnnouncementDto } from 'src/yys/dto/create.announcement.dto';
import { CreateYYSDto } from 'src/yys/dto/create.yys.dto';
import { YYSAddClassificationDto } from 'src/yys/dto/yys.addClassification.dto';
import { YYSRequestStateDto } from 'src/yys/dto/yys.sendRequestState.dto';

export interface SapInterface {
  typeMultipleGet(data: TypeGetDto, header);
  sapStockInformation(typeCode, header);
  findTypeNodeById(typeGetObject: TypeGetObject, header);
  getTypesBySuperset(superSet, neo4jQuery, header);
  orderRequest(headerId, header);
  orderResponse(sapResponseDto: SapResponseDto, header);
  createSpareType(createSpareTypeDto: CreateSpareTypeDto, header);
  createResourceType(createTypeDto: CreateResourceTypeDto, header);
  createMaterial(createMaterialDto: CreateMaterialDto, header);
  createBlockMaterialRequest(createBlockMaterialDto: CreateBlockMaterialDto, header);
  createSatRequest(sapCreateOrderRequest, header);
  updateSatMaterialRequest(updateSatMaterial, header);
  deleteSatRequest(sapDeleteOrderRequest, header);
  findTypeWithSearchString(header, neo4jQuery, searchString);
  findTypeWithSearchStringTotalCount(header, searchString);
  findTypeWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;

  findTypeWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  
  materialConsumption(data:MaterialConsumptionDto,header);
  getHistoryOfMaterial(data:TypeGetObject,header);

  ////////// SAP - MAHAL ENTEGRASYONU //////////////
  createMahal(mahalInput: Data, header) ;

}

export interface YYSInterface {
  createYYS(createYYSDto: CreateYYSDto, header);
  getYYS(id, header);
  sendRequestState(yYSRequestStateDto: YYSRequestStateDto, header);
  addRequestType(yYSAddClassificationDto: YYSAddClassificationDto, header);
  createAnnouncement(createAnnouncementDto, header);
  deleteRequestType(requestTypeEntegrationCode:string, header, requestSubTypeEntegrationCode?:string);
  postAnnouncementFiles(createAnnouncementDto: CreateYYSAnnouncementDto, header: any)
}

export interface SiemensInterface {
  createFaultTask(createFaultTaskDto, header);
  getFaultTask(id, header);
  syncComponents(header);
  alertClear(alertClearDto: AlertClearDto, header);
  componentSuppression(componentSuppressionDto: ComponentSuppressionDto, header);
  woUpdateStatus(woUpdateStatusDto: WoUpdateStatusDto, header);
  checkAlarmStatus(alertStatusDto: AlertStatusDto, header);
}
