import { ExportExcelDto } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { StructureGetDto } from 'src/facility-structures/dto/get-multiple-structure.dto';
import { SpaceParentGetArrayDto } from 'src/facility-structures/dto/get-parent-of-spaces.dto';
import { FacilityInterface } from './facility.interface';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { UpdateWareHouseMaterialDto } from 'src/warehouse/dto/update-warehouse.dto';
import { UpdateStructureMaterialDto } from 'src/facility-structures/dto/update.material.dto';
import { SpaceBlockDivideInput, SpaceInput } from 'src/graphql/gql-types';

export interface FacilityExcelInterface<T> extends FacilityInterface<T> {
  addBuildingWithCobie(file: Express.Multer.File, header: MainHeaderInterface): any;
  addFloorsToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string): any;
  addSpacesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string): any;
  addZonesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string): any;
  findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString);

  getJointSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface): any;
  getZonesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface): any;
  getSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface): any;

  getPropsOfSpace(locationCode: string, buildingKey: string, header: MainHeaderInterface): any;

  getFacilityStructureWithChildren(header: MainHeaderInterface): any;

  findOneSpaceOrJointSpaceByKey(key: string, header);

  multipleGet(data: StructureGetDto, header);

  getParentsOfStructure(data: SpaceParentGetArrayDto, header);

  findWithSearchString(StructureSearchString: string, neo4jQuery: PaginationParams, header);

  howManyComponentsAreThere(key: string, header: any);

  updateStructureMaterial(updateStructureMaterialDto: UpdateStructureMaterialDto, header);

  getMainStructure(header);

  buildingExample(key: string, structureData: any, header);

  updateStructureMaterialForResource(updateStructureMaterialDto: UpdateStructureMaterialDto, header);

  getStructureOrWarehouse(id: string, label: string, header);

  // SAP
  blokSpace(header, spaceCode: String);
  // SAP
  divideSpace(header, oldSpaceCode: String, structureDataFull: SpaceBlockDivideInput);

  getFacilityStructureTreeOfSpace(header, spaceId: string);

  getSpaceByCode(code: string, header);

  getBuildingByChildId(childId: any, header: any);

  getZoneBySpaceId(spaceId: any, header: any);

  findOneNodeByCode(label: string[], realm: string, language: string, code:string)

  updateFacilityStructureFromSAP(header, structureData: any)

}
