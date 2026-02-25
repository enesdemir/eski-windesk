import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SapInterface } from 'src/common/interface/sap.interface ';
import { CreateResourceTypeDto } from './dto/create.resource.type.dto';
import { CreateSpareTypeDto } from './dto/create.spare.type.dto';
import { SapResponseDto } from './dto/sap.response.dto';
import { CreateMaterialDto, TypeGetDto, TypeGetObject } from './dto/create.material.dto';

import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { MaterialConsumptionDto } from './dto/material.consumption.dto';
import { OtelMethodCounter, Span } from 'nestjs-otel';
//import { BLOKGRUP, Data } from 'src/graphql/gql-types';
import { SapRepository } from './repositories/sap.repository';
import { Data } from './dto/create.structure.dto';

@Injectable()
export class SapService {
  constructor(
    @Inject(RepositoryEnums.SAP)
    private readonly sapRepository: SapRepository,
  ) {}

  @Span('Sap - createBlockMaterialRequest')
  @OtelMethodCounter()
  async createBlockMaterialRequest(createBlockMaterialDto, header) {
    return await this.sapRepository.createBlockMaterialRequest(createBlockMaterialDto, header);
  }

  @Span('Sap - createSatRequest')
  @OtelMethodCounter()
  async createSatRequest(sapCreateOrderRequest, header) {
    return await this.sapRepository.createSatRequest(sapCreateOrderRequest, header);
  }

  @Span('Sap - updateSatMaterialRequest')
  @OtelMethodCounter()
  async updateSatMaterialRequest(updateSatMaterial, header) {
    return await this.sapRepository.updateSatMaterialRequest(updateSatMaterial, header);
  }

  @Span('Sap - deleteSatRequest')
  @OtelMethodCounter()
  async deleteSatRequest(sapDeleteSatRequestDto, header) {
    return await this.sapRepository.deleteSatRequest(sapDeleteSatRequestDto, header);
  }

  @Span('Sap - sapStockInformation')
  @OtelMethodCounter()
  async sapStockInformation(typeCode, header) {
    return await this.sapRepository.sapStockInformation(typeCode, header);
  }

  @Span('Sap - typeMultipleGet')
  @OtelMethodCounter()
  async typeMultipleGet(data: TypeGetDto, header) {
    return await this.sapRepository.typeMultipleGet(data, header);
  }

  @Span('Sap - findTypeNodeById')
  @OtelMethodCounter()
  async findTypeNodeById(typeGetObject: TypeGetObject, header) {
    return await this.sapRepository.findTypeNodeById(typeGetObject, header);
  }

  @Span('Sap - findTypesBySuperset')
  @OtelMethodCounter()
  async findTypesBySuperset(superSet, neo4jQuery: PaginationParams, header) {
    return await this.sapRepository.getTypesBySuperset(superSet, neo4jQuery, header);
  }

  @Span('Sap - orderRequest')
  @OtelMethodCounter()
  async orderRequest(headerId, header) {
    return await this.sapRepository.orderRequest(headerId, header);
  }

  @Span('Sap - orderResponse')
  @OtelMethodCounter()
  async orderResponse(sapResponseDto: SapResponseDto, header) {
    return await this.sapRepository.orderResponse(sapResponseDto, header);
  }

  @Span('Sap - createSpareType')
  @OtelMethodCounter()
  async createSpareType(createSpareTypeDto: CreateSpareTypeDto, header) {
    return await this.sapRepository.createSpareType(createSpareTypeDto, header);
  }

  @Span('Sap - createResourceType')
  @OtelMethodCounter()
  async createResourceType(createResourceTypeDto: CreateResourceTypeDto, header) {
    return await this.sapRepository.createResourceType(createResourceTypeDto, header);
  }

  @Span('Sap - createMaterial')
  @OtelMethodCounter()
  async createMaterial(createSpareDto: CreateMaterialDto, header) {
    return await this.sapRepository.createMaterial(createSpareDto, header);
  }

  @Span('Sap - findTypeWithSearchString')
  @OtelMethodCounter()
  findTypeWithSearchString(header, neo4jQuery, searchString) {
    return this.sapRepository.findTypeWithSearchString(header, neo4jQuery, searchString);
  }

  @Span('Sap - findTypeWithSearchStringTotalCount')
  @OtelMethodCounter()
  findTypeWithSearchStringTotalCount(header, searchString) {
    return this.sapRepository.findTypeWithSearchStringTotalCount(header, searchString);
  }

  @Span('Sap - findTypeWithSearchStringByColumn')
  @OtelMethodCounter()
  findTypeWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.sapRepository.findTypeWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Span('Sap - findTypeWithSearchStringByColumnTotalCount')
  @OtelMethodCounter()
  findTypeWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.sapRepository.findTypeWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Span('Sap - materialConsumption')
  @OtelMethodCounter()
  materialConsumption(data: MaterialConsumptionDto, header) {
    return this.sapRepository.materialConsumption(data, header);
  }

  @Span('Sap - getHistoryOfMaterial')
  @OtelMethodCounter()
  getHistoryOfMaterial(data: TypeGetObject, header) {
    return this.sapRepository.getHistoryOfMaterial(data, header);
  }

  ///////////////////////////////// SAP MAHAL ENTEGRASYONU /////////////////////////////////

  @Span('Sap - create mahal')
  @OtelMethodCounter()
  async create(mahalInput: Data, header){

     return await this.sapRepository.createMahal(mahalInput, header);
   }

  @Span('Sap - getAllEmployees')
  @OtelMethodCounter()
  async getAllEmployees(){
    return  await this.sapRepository.MAHALTYPEModel.find ({
      selectionSet: `{
       isDeleted
      }`
    })
  }


}
