import { HttpException, Inject, Injectable } from '@nestjs/common';
import { ExportExcelDto } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { FacilityExcelInterface } from 'src/common/interface/facility.excel.interface';
import { StructureGetDto } from '../dto/get-multiple-structure.dto';
import { SpaceParentGetArrayDto } from '../dto/get-parent-of-spaces.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { UpdateStructureMaterialDto } from '../dto/update.material.dto';
import { FacilityStructure, FacilityStructureInput, SpaceInput } from 'src/graphql/gql-types';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { FacilityStructureRepository } from '../repositories/structure.repository';


@Injectable()
export class StructureService {
  constructor(
    @Inject(RepositoryEnums.FACILITY_STRUCTURE)
    private readonly facilityStructureRepository:  FacilityStructureRepository, //FacilityExcelInterface<any>,
    private readonly neo4jService: Neo4jService,

  ) {}

  async create(
    key: string,
    createFacilityStructureDto: Object,
    realm: string,
    language: string,
    authorization: any,
    files?: any,
  ) {
    return await this.facilityStructureRepository.create(
      key,
      createFacilityStructureDto,
      realm,
      language,
      authorization,
      files ? files : undefined,
    );
  }
  async getKey(buildingName: string[]) {
    return await this.facilityStructureRepository.getKey(buildingName);
  }
  async createv2(
    key: string,
    createFacilityStructureDto: Object,
    realm: string,
    language: string,
    authorization: any,
    files?: any,
    siteKey?: string,
  ) {
    return await this.facilityStructureRepository.create(
      key,
      createFacilityStructureDto,
      realm,
      language,
      authorization,
      files ? files : undefined,
      siteKey,
    );
  }

  update(
    key: string,
    updateFacilityStructureDto: Object,
    realm: string,
    label: string[],
    language: string,
    authorization: any,
    files?: any,
  ) {
    return this.facilityStructureRepository.update(
      key,
      updateFacilityStructureDto,
      realm,
      label,
      language,
      authorization,
      files,
    );
  }

  async createSapStructure(
    key: string,
    createFacilityStructureDto: Object,
    realm: string,
    language: string,
    authorization: any,
    files?: any,
  ) {
    return await this.facilityStructureRepository.createSapStructure(
      key,
      createFacilityStructureDto,
      realm,
      language,
      authorization,
      files ? files : undefined,
    );
  }

  async updateSapStructure(
    key: string,
    updateFacilityStructureDto: Object,
    realm: string,
    label: string[],
    language: string,
    authorization: any,
    files?: any,
  ) {
    return this.facilityStructureRepository.updateSapStructure(
      key,
      updateFacilityStructureDto,
      realm,
      label,
      language,
      authorization,
      files,
    );
  }

  findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString) {
    return this.facilityStructureRepository.findWithLimitedIdSearchString(
      header,
      searchIdDto,
      neo4jQuery,
      searchString,
    );
  }

  async findOneNode(key: string, labelsDto, realm: string, language: string) {
    //checkObjectIddİsValid(id);
    return await this.facilityStructureRepository.findOneNodeByKey(key, labelsDto, realm, language);
  }

  async findOneNodeById(id: string, label: string[], realm: string, language: string) {
    //checkObjectIddİsValid(id);
    return await this.facilityStructureRepository.findOneNodeById(id, label, realm, language);
  }

  async findOneNodeByIdThin(id: string, label: string[], realm: string, language: string) {
    //checkObjectIddİsValid(id);
    return await this.facilityStructureRepository.findOneNodeByIdThin(id, label, realm, language);
  }

  remove(id: string, realm: string, label: string[], language: string) {
    return this.facilityStructureRepository.delete(id, realm, label, language);
  }

  async changeNodeBranch(
    id: string,
    target_parent_id: string,
    label: string[],
    label_target: string[],
    realm: string,
    language: string,
  ) {
    return await this.facilityStructureRepository.changeNodeBranch(
      id,
      target_parent_id,
      label,
      label_target,
      realm,
      language,
    );
  }

  findChildrenByFacilityTypeNode(typename: string, realm: string, language: string) {
    return this.facilityStructureRepository.findChildrenByFacilityTypeNode(typename, realm, language);
  }

  addPlanToFloor(key: string, realm: string, language: string) {
    return this.facilityStructureRepository.addPlanToFloor(key, realm, language);
  }

  async addBuildingWithCobie(file: Express.Multer.File, header: MainHeaderInterface) {
    return await this.facilityStructureRepository.addBuildingWithCobie(file, header);
  }

  async addFloorsToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    return await this.facilityStructureRepository.addFloorsToBuilding(file, header, buildingKey);
  }

  async addSpacesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    return await this.facilityStructureRepository.addSpacesToBuilding(file, header, buildingKey);
  }

  async addZonesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    return await this.facilityStructureRepository.addZonesToBuilding(file, header, buildingKey);
  }

  async getJointSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    return await this.facilityStructureRepository.getJointSpacesAnExcelFile(res, body, header);
  }

  async getZonesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    return await this.facilityStructureRepository.getZonesAnExcelFile(res, body, header);
  }

  async getSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    return await this.facilityStructureRepository.getSpacesAnExcelFile(res, body, header);
  }

  async getPropsOfSpace(locationCode: string, buildingKey: string, header: MainHeaderInterfaceWithToken) {
    return await this.facilityStructureRepository.getPropsOfSpace(locationCode, buildingKey, header);
  }

  async getFacilityStructureWithChildren(header: MainHeaderInterface) {
    return await this.facilityStructureRepository.getFacilityStructureWithChildren(header);
  }

  async findOneSpaceOrJointSpaceByKey(key: string, header) {
    return await this.facilityStructureRepository.findOneSpaceOrJointSpaceByKey(key, header);
  }

  async multipleGet(data: StructureGetDto, header) {
    return await this.facilityStructureRepository.multipleGet(data, header);
  }

  async getParentsOfStructure(data: SpaceParentGetArrayDto, header) {
    return await this.facilityStructureRepository.getParentsOfStructure(data, header);
  }

  async structureSearchString(structureSearchString: string, neo4jQuery: PaginationParams, header) {
    return await this.facilityStructureRepository.findWithSearchString(structureSearchString, neo4jQuery, header);
  }

  async howManyComponentsAreThere(key: string, header: any) {
    return await this.facilityStructureRepository.howManyComponentsAreThere(key, header);
  }

  async updateStructureMaterial(updateStructureMaterialDto: UpdateStructureMaterialDto, header) {
    return await this.facilityStructureRepository.updateStructureMaterial(updateStructureMaterialDto, header);
  }

  async getMainStructure(header) {
    return await this.facilityStructureRepository.getMainStructure(header);
  }

  async buildingExample(key: string, structureData: any, header) {
    return await this.facilityStructureRepository.buildingExample(key, structureData, header);
  }

  async updateStructureMaterialForResource(updateStructureMaterialDto: UpdateStructureMaterialDto, header) {
    return await this.facilityStructureRepository.updateStructureMaterialForResource(
      updateStructureMaterialDto,
      header,
    );
  }

  async getStructureOrWarehouse(id, label, header) {
    return await this.facilityStructureRepository.getStructureOrWarehouse(id, label, header);
  }

  // SAP
  async blokSpace(header, spaceCode: String) {
    return await this.facilityStructureRepository.blokSpace(header, spaceCode);
  }
  // SAP
  async divideSpace(header, oldSpaceCode: String, structureDataFull: any) {
    return await this.facilityStructureRepository.divideSpace(header, oldSpaceCode, structureDataFull);
  }

  async getFacilityStructureTreeOfSpace(header, spaceId: string) {
    return await this.facilityStructureRepository.getFacilityStructureTreeOfSpace(header, spaceId);
  }

  async facilityStructureOtheSourceIntegrationListener(message: FacilityStructureInput, header) {
    try {
      console.log('******************listener içi *******', message);
      const { authorization, language, realm } = header;

      const facilityRoot = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, realm },
        [],
      );
      if (!facilityRoot) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      const structure: FacilityStructureInput = message;
      structure.spaceInput.transactionInput = structure?.transactionInput;
      if (structure?.transactionInput?.transactionType == '1') {
        //create

        const floor = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.FLOOR],
          {
            isDeleted: false,
            code:
              structure?.buildingInput?.projectName +
              '-' +
              structure?.buildingInput?.code +
              '-' +
              structure?.blockInput?.code +
              '-' +
              structure?.floorInput?.code,
          },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false,
        );
        if (floor?.length > 0) {
          await this.createSapStructure(
            floor?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput,
            realm,
            language,
            authorization,
          );
        } else {
          const block = await this.neo4jService.findChildrensByIdAndFilters(
            +facilityRoot[0].get('n').identity.low,
            [Neo4jLabelEnum.FACILITY_STRUCTURE],
            { isDeleted: false },
            [Neo4jLabelEnum.BLOCK],
            { isDeleted: false, code: structure?.blockInput?.code },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            false,
          );
          if (block?.length > 0) {
            structure.floorInput.code =
              structure?.buildingInput?.projectName +
              '-' +
              structure?.buildingInput?.code +
              '-' +
              structure?.blockInput?.code +
              '-' +
              structure?.floorInput?.code;
            let createdFloorNode = await this.createSapStructure(
              block?.[0]?.get('children')?.properties?.key,
              structure?.floorInput,
              realm,
              authorization,
              language,
            );
            await this.createSapStructure(
              createdFloorNode?.properties?.key,
              structure?.spaceInput,
              realm,
              authorization,
              language,
            );
          } else {
            const blockGroup = await this.neo4jService.findChildrensByIdAndFilters(
              +facilityRoot[0].get('n').identity.low,
              [Neo4jLabelEnum.FACILITY_STRUCTURE],
              { isDeleted: false },
              [Neo4jLabelEnum.BUILDING],
              { isDeleted: false, code: structure?.buildingInput?.code },
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
              false,
            );
            if (blockGroup?.length > 0) {
              let createdBlockNode = await this.createSapStructure(
                blockGroup?.[0]?.get('children')?.properties?.key,
                structure?.blockInput,
                realm,
                authorization,
                language,
              );

              structure.floorInput.code =
                structure?.buildingInput?.projectName +
                '-' +
                structure?.buildingInput?.code +
                '-' +
                structure?.blockInput?.code +
                '-' +
                structure?.floorInput?.code;
              let createdFloorNode = await this.createSapStructure(
                createdBlockNode?.properties?.key,
                structure?.floorInput,
                realm,
                authorization,
                language,
              );
              await this.createSapStructure(
                createdFloorNode?.properties?.key,
                structure?.spaceInput,
                realm,
                authorization,
                language,
              );
            } else {
              let createdBlockGroupNode = await this.createSapStructure(
                facilityRoot?.[0]?.get('n')?.properties?.key,
                structure?.buildingInput,
                realm,
                authorization,
                language,
              );
              let createdBlockNode = await this.createSapStructure(
                createdBlockGroupNode?.properties?.key,
                structure?.blockInput,
                realm,
                authorization,
                language,
              );
              structure.floorInput.code =
                structure?.buildingInput?.projectName +
                '-' +
                structure?.buildingInput?.code +
                '-' +
                structure?.blockInput?.code +
                '-' +
                structure?.floorInput?.code;
              let createdFloorNode = await this.createSapStructure(
                createdBlockNode?.properties?.key,
                structure?.floorInput,
                realm,
                authorization,
                language,
              );
              await this.createSapStructure(
                createdFloorNode?.properties?.key,
                structure?.spaceInput,
                realm,
                authorization,
                language,
              );
            }
          }
        }
      } else if (structure?.transactionInput?.transactionType == '2') {
        //update

        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false,
        );
        if (space?.length > 0) {
          await this.updateSapStructure(
            space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput,
            realm,
            ['Space'],
            authorization,
            language,
          );
        }
      } else if (structure?.transactionInput?.transactionType == '3') {
        //block
        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false,
        );
        if (space?.length > 0) {
          await this.updateSapStructure(
            space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput,
            realm,
            ['Space'],
            authorization,
            language,
          );
        }
      } else if (structure?.transactionInput?.transactionType == '4') {
        //unblock
        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false,
        );
        if (space?.length > 0) {
          await this.updateSapStructure(
            space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput,
            realm,
            ['Space'],
            authorization,
            language,
          );
        }
      }
      return 'success';
    } catch (error) {
      //throw  error;
      console.log(error);
    }
  }

 async updateFacilityStructureFromSAP(header, payload:IdentifierLabelDto) {
  try {
    const {realm, authorization, language} = header;
    const {identifier:blkid, label} = payload;
    let inputBlockBuildingNames = await this.facilityStructureRepository.blockModel.find({
      where: {id: +blkid, isDeleted: false},
      selectionSet: `{
        name
        buildingOfBlockConnection (where: {node:{isDeleted:false}, edge:{isDeleted:false}}) {
          edges {
            node {
              name
            }
          }
        }
      }`
    })
    
    const inputBlockName = inputBlockBuildingNames?.[0]?.name;
    const inputBuildingName = inputBlockBuildingNames?.[0]?.buildingOfBlockConnection?.edges?.[0]?.node?.name;
    
    let cypher = `match(n:SAPMahalUpdate) return n.updatePayload`;
    let response = await this.neo4jService.read(cypher);
    let inputresponse = JSON.parse(response?.records?.[0]?._fields?.[0]);
    let inputBlockCode;

    for (let input of inputresponse) {
      if (input[1]?.trim() == inputBlockName && input[2]?.trim() == inputBuildingName) {
        inputBlockCode = input[0];
      }
    }

    if (!inputBlockCode) {
      throw new HttpException('Blok kodu bulunamadı', 400);
    }
    


    let sapUrl = `https://esb.ifm.gov.tr/zoho_sap_integrations/v1/zre_bapi_ent`;
    let body = {
    "ZRE_BAPI_RE_RO_GET_LIST": {
        "DETAIL_DATA_FROM": "2026-01-27",
        "DETAIL_DATA_TO": "2026-01-27",
        "MAX_ROWS": "",
        "SELECT_X": {
            "RENTAL_OBJECT": "X",
            "EXTENSION_OUT": "X"
        },
        "SELOPTION": {
            "item": [
                {
                    "FIELD_NAME": "BUILDING",
                    "SIGN": "I",
                    "OPTION": "EQ",
                    "FIELD_VALUE_LOW": inputBlockCode,
                    "FIELD_VALUE_HIGH": ""
                }
            ]
        }
      }
    }
 
   const token = Buffer.from(`${process.env.SAP_USERNAME}:${process.env.SAP_PASSWORD}`, 'utf8').toString('base64');
    const res = await fetch(sapUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    });

    console.log(body)

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log(data);
   

    let mahalIdentifiers = [];
    let rentalObjects = [];

    if (data?.EXTENSION_OUT?.length>0) {

      for (let i = 0; i < data.EXTENSION_OUT.length; i++) {
       try {
         let mhList = [];
        let mh1 = {};
        let mh2 = {};
        mh1['STRUCTURE'] = data.EXTENSION_OUT[i].STRUCTURE;
        mh1['VALUEPART1'] = data.EXTENSION_OUT[i].VALUEPART1;
        mhList.push(mh1);
        mh2['STRUCTURE'] = data.EXTENSION_OUT[i+1].STRUCTURE;
        mh2['VALUEPART1'] = data.EXTENSION_OUT[i+1].VALUEPART1;
        mhList.push(mh2);
        mahalIdentifiers.push(mhList);
        i = i+2;
       } catch(err1) {
          i = i+2;
          console.log(err1);
       }
        
      }
    } 

     if (data?.RENTAL_OBJECT?.length>0) {
       
      for (let i = 0; i < data.RENTAL_OBJECT.length; i++) {
         let rentalObject = {};
        rentalObject['RENTAL_OBJECT'] = (+data?.RENTAL_OBJECT[i].RENTAL_OBJECT).toString();  //full mahal kodu
        rentalObject['USAGE_TYPE'] = data?.RENTAL_OBJECT[i].USAGE_TYPE;   //kullanım tipi (sınıflama)
        rentalObject['RENTAL_OBJECT_TEXT'] = data?.RENTAL_OBJECT[i].RENTAL_OBJECT_TEXT;  //mahal name
        rentalObject['BUILDING'] = (+data?.RENTAL_OBJECT[i].BUILDING).toString();  //blok kodu
        rentalObject['RENTAL_UNIT_OLD_SYSTEM'] = data?.RENTAL_OBJECT[i].RENTAL_UNIT_OLD_SYSTEM; //eski mahal kodu (dokümanda gecen)
        rentalObject['FLOOR'] = data?.RENTAL_OBJECT[i].FLOOR;  //kat kodu
        rentalObject['FLOOR_TEXT'] = data?.RENTAL_OBJECT[i].FLOOR_TEXT;  //kat adı
        rentalObjects.push(rentalObject);
      }
     }
     if (rentalObjects?.length == 0 || mahalIdentifiers?.length == 0) {
           throw new HttpException('Blok için güncelleme seti bulunamadı', 400);
     }
   
    for (let mahalIdentifier of mahalIdentifiers) {
         let spaceInput = {};
         let floorInput = {};
         let blockInput = {}; 
         let buildingInput = {};  
          let fullmahalkod = "";
          let architectural = "";
          let mahalkod = "";
          let floorCode = "";

          let blockCode = "";
          let buildingCode = "";

        for (let mahaldetail of mahalIdentifier) {
           if (mahaldetail?.STRUCTURE == "ZZMHLKD") {
            fullmahalkod = mahaldetail?.VALUEPART1;
           }
           else if ( mahaldetail?.STRUCTURE == "ZZTVFKD") {
             architectural = mahaldetail?.VALUEPART1;
           }
          
           if (architectural) {
            spaceInput["architecturalName"] = architectural;
            spaceInput["architecturalCode"] = architectural;
           }
           if (fullmahalkod) {
              mahalkod = fullmahalkod?.split('-')[4];  //mahal kodu
           }
           floorCode = fullmahalkod?.split('-')[0]+'-'+fullmahalkod?.split('-')[1]+'-'+fullmahalkod?.split('-')[2]+'-'+fullmahalkod?.split('-')[3];  //kat kodu
           blockCode = fullmahalkod?.split('-')[2];  //blok kodu
           buildingCode = fullmahalkod?.split('-')[1]  //bina kodu (blok grup)
        }


   
        let rentalObject = rentalObjects?.filter(ro => ro.RENTAL_OBJECT == mahalkod);
        if (rentalObject?.length>0) {
           spaceInput["canRent"] = BigInt( rentalObject?.[0]?.RENTAL_OBJECT).toString().startsWith("999") ? false:true;
           spaceInput["name"] = rentalObject?.[0]?.RENTAL_OBJECT_TEXT;
           spaceInput["usage"] = rentalObject?.[0]?.USAGE_TYPE;
           spaceInput["code"] = fullmahalkod;

          floorInput["name"] = rentalObject?.[0]?.FLOOR_TEXT;
          floorInput["code"] = floorCode;

          blockInput["code"] = blockCode;
          buildingInput["code"] = buildingCode;
          const inputData = {spaceInput, floorInput, blockInput, buildingInput};
          try {
           
          let mahalInDb = await this.facilityStructureRepository.spaceModel.find({
            where: {code: fullmahalkod, isDeleted: false},
            selectionSet: `{
                code
            }
            `
          }) 

          if (mahalInDb?.length > 0) { 
            await this.facilityStructureRepository.updateFacilityStructureFromSAP(header, inputData);
          } else {
            await this.createFacilityStructureFromSAP(inputData, header);
          }            
           
          }
          catch(err) {
            throw err;
          }        
        }
      }









    // let mahalIdentifiers = [];
    // let rentalObjects = [];

    // if (data?.EXTENSION_OUT?.length>0) {
    //   for (let i = 0; i < data.EXTENSION_OUT.length; i++) {
    //     let mhList = [];
    //     let mh1 = {};
    //     let mh2 = {};
    //     mh1['STRUCTURE'] = data.EXTENSION_OUT[i].STRUCTURE;
    //     mh1['VALUEPART1'] = data.EXTENSION_OUT[i].VALUEPART1;
    //     mhList.push(mh1);
    //     mh2['STRUCTURE'] = data.EXTENSION_OUT[i+1].STRUCTURE;
    //     mh2['VALUEPART1'] = data.EXTENSION_OUT[i+1].VALUEPART1;
    //     mhList.push(mh2);
    //     i = i+1;
    //     mahalIdentifiers.push(mhList);
    //   }
    // } 

    //  if (data?.RENTAL_OBJECT?.length>0) {
    //     let rentalObject = {};
    //   for (let i = 0; i < data.RENTAL_OBJECT.length; i++) {
    //     rentalObject['RENTAL_OBJECT'] = (+data?.RENTAL_OBJECT[i].RENTAL_OBJECT).toString();  //full mahal kodu
    //     rentalObject['USAGE_TYPE'] = data?.RENTAL_OBJECT[i].USAGE_TYPE;   //kullanım tipi (sınıflama)
    //     rentalObject['RENTAL_OBJECT_TEXT'] = data?.RENTAL_OBJECT[i].RENTAL_OBJECT_TEXT;  //mahal name
    //     rentalObject['BUILDING'] = (+data?.RENTAL_OBJECT[i].BUILDING).toString();  //blok kodu
    //     rentalObject['RENTAL_UNIT_OLD_SYSTEM'] = data?.RENTAL_OBJECT[i].RENTAL_UNIT_OLD_SYSTEM; //eski mahal kodu (dokümanda gecen)
    //     rentalObject['FLOOR'] = data?.RENTAL_OBJECT[i].FLOOR;  //kat kodu
    //     rentalObject['FLOOR_TEXT'] = data?.RENTAL_OBJECT[i].FLOOR_TEXT;  //kat adı
    //     rentalObjects.push(rentalObject);
    //   }
    //  }

    // for (let mahalIdentifier of mahalIdentifiers) {
    //    let mahalInput = {};
    //    let floorInput = {}; 
    //     let fullmahalkod = "";
    //     let architectural = "";
    //     let mahalkod = "";
    //   for (let mahaldetail of mahalIdentifier) {
    //      if (mahalIdentifier?.STRUCTURE == "ZZMHLKD") {
    //       fullmahalkod = mahalIdentifier?.VALUEPART1;
    //      }
    //      else if ( mahalIdentifier?.STRUCTURE == "ZZTVFKD") {
    //        architectural = mahalIdentifier?.VALUEPART1;
    //      }
        
    //      if (architectural) {
    //       mahalInput["architecturalName"] = architectural;
    //       mahalInput["architecturalCode"] = architectural;
    //      }
    //      if (fullmahalkod) {
    //         mahalkod = fullmahalkod?.split('-')[4];  //mahal kodu
    //      }
    //   }
  
    //   let rentalObject = rentalObjects?.filter(ro => ro.RENTAL_OBJECT == mahalkod);
    //   if (rentalObject?.length>0) {
    //      mahalInput["canRent"] = BigInt( rentalObject?.[0]?.RENTAL_OBJECT).toString().startsWith("999") ? false:true;
    //      mahalInput["name"] = rentalObject?.[0]?.RENTAL_OBJECT_TEXT;
    //      mahalInput["usage"] = rentalObject?.[0]?.USAGE_TYPE;
    //      mahalInput["code"] = fullmahalkod;

    //     if (rentalObject?.[0]?.FLOOR && rentalObject?.[0]?.FLOOR != "") {
    //         floorInput["code"] = rentalObject?.[0]?.FLOOR;
    //     }
    //     floorInput["name"] = rentalObject?.[0]?.FLOOR_TEXT;
    //   }

    //    const inputData = {mahalInput, floorInput};
    // }

    //       //spaceInput: {     
    //       // measurementBrut: measurementBrut,
    //       // measurementNet: measurementNet,
    //       // grossArea:grossArea,
    //       // netArea: netArea,
  
 return "success";
 }
  catch (error){
    throw error;
  }
 }

 async createFacilityStructureFromSAP(message: FacilityStructureInput, header) {
    try {
      const { authorization, language, realm } = header;
      const facilityRoot = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, realm },
        [],
      );
      if (!facilityRoot) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      const structure: FacilityStructureInput = message;
      //create
      let mahalKodDizi = structure?.spaceInput?.code?.split('-');
      if (!mahalKodDizi || mahalKodDizi.length < 5) {
        //throw new HttpException('Geçersiz veya eksik mahal kodu', 400);
        return;
      }
      let floorKod = mahalKodDizi[0] + '-' + mahalKodDizi[1] + '-' + mahalKodDizi[2] + '-' + mahalKodDizi[3];
      let blockKod = mahalKodDizi[2];
      const floor = await this.neo4jService.findChildrensByIdAndFilters(
        +facilityRoot[0].get('n').identity.low,
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false },
        [Neo4jLabelEnum.FLOOR],
        {
          isDeleted: false,
          code: floorKod
        },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        false,
      );
      if (floor?.length > 0) {
        if (!structure?.spaceInput?.nodeType) {structure.spaceInput.nodeType = 'Space'};
        await this.createSapStructure(
          floor?.[0]?.get('children')?.properties?.key,
          structure?.spaceInput,
          realm,
          language,
          authorization
        );
      } 
      else {

         const block = await this.neo4jService.findChildrensByIdAndFilters(
            +facilityRoot[0].get('n').identity.low,
            [Neo4jLabelEnum.FACILITY_STRUCTURE],
            { isDeleted: false },
            [Neo4jLabelEnum.BLOCK],
            { isDeleted: false, code: blockKod },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            false,
          );

        structure.floorInput.code = floorKod;
         if (!structure?.floorInput?.nodeType) {structure.floorInput.nodeType = 'Floor'};
        let createdFloorNode = await this.createSapStructure(
            block?.[0]?.get('children')?.properties?.key,
            structure?.floorInput,
            realm,
            language,
            authorization
            
          );
        
         if (!structure?.spaceInput?.nodeType) {structure.spaceInput.nodeType = 'Space'};  
        await this.createSapStructure(
          createdFloorNode?.properties?.key,
          structure?.spaceInput,
          realm,
          language,
          authorization
        );
      }
      return 'success';
    } catch (error) {
      //throw  error;
      console.log(error);
    }
  }

  async getSpaceByCode(code: string, header) {
    return await this.facilityStructureRepository.getSpaceByCode(code, header);
  }

  async searchSpacesUsingFulltext(searchString: string, limit: number, header: any) {
    return await (this.facilityStructureRepository as any).searchSpaces(searchString, limit, header);
  }

  async getBuildingByChildId(childId: any, header: any) {
    return await this.facilityStructureRepository.getBuildingByChildId(childId, header);
  }

  async getZoneBySpaceId(spaceId: any, header: any) {
    return await this.facilityStructureRepository.getZoneBySpaceId(spaceId, header);
  }

   async findOneNodeByCode(label: string[], realm: string, language: string, code: string) {
    //checkObjectIddİsValid(id);
    return await this.facilityStructureRepository.findOneNodeByCode(label, realm, language, code);
  }

  async getParentsAndChildrenByAnyGivenStructureId(structureId: string, header: any) {
    return await this.facilityStructureRepository.getParentsAndChildrenByAnyGivenStructureId(structureId, header);
  }
}
