import { Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ComponentInterface } from 'src/common/interface/component.interface';
import {
  ComponentDeleteDto,
  ComponentGetDto,
  ComponentGetDtoCode,
  CreateComponentDto,
} from '../dto/create.component.dto';
import { UpdateComponentDto } from '../dto/update.component.dto';
import { ImageGetDto } from '../dto/image-update.dto';
import { UpdateDesigoComponentProperty } from '../dto/update-desigo-component-property.dto';
import { generateUuid } from 'src/common/const/kafka.conf';
@Injectable()
export class ComponentService {
  constructor(
    @Inject(RepositoryEnums.COMPONENTS)
    private readonly componentRepository: ComponentInterface<any>,
  ) {}

  async create(createCopmponentDto: CreateComponentDto, header, files?: any) {
    return await this.componentRepository.create(createCopmponentDto, header, files);
  }

  findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header) {
    return this.componentRepository.findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  }

  findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header) {
    return this.componentRepository.findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  }

  findNodesWithOrderByAdvancedSearch(relationsPropsArray, searchedStringTotalCount, neo4jQuery, header) {
    return this.componentRepository.findNodesWithOrderByAdvancedSearch(
      relationsPropsArray,
      searchedStringTotalCount,
      neo4jQuery,
      header,
    );
  }

  getComponentRelationArray(header) {
    return this.componentRepository.getComponentRelationArray(header);
  }

  findNodesByRealm(header, neo4jQuery) {
    return this.componentRepository.findOneByRealm(header, neo4jQuery);
  }
  getComponentByKey(key: string, header) {
    return this.componentRepository.getComponentByKey(key, header);
  }

  findNodesTotalCount(header) {
    return this.componentRepository.findOneByRealmTotalCount(header);
  }

  findWithSearchString(header, neo4jQuery, searchString) {
    return this.componentRepository.findWithSearchString(header, neo4jQuery, searchString);
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.componentRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.componentRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.componentRepository.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    searchedStringTotalCount,
  ) {
    return this.componentRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.componentRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  update(id: string, updateComponentDtoDto: UpdateComponentDto, header, files?: any) {
    return this.componentRepository.update(id, updateComponentDtoDto, header, files);
  }

  remove(id: string, header) {
    return this.componentRepository.delete(id, header);
  }

  async findOneNode(key: string, header) {
    //checkObjectIddİsValid(id);
    return await this.componentRepository.findOneNodeByKey(key, header);
  }

  async findOneNodeById(id: string, header) {
    //checkObjectIddİsValid(id);
    return await this.componentRepository.findOneNodeById(id, header);
  }

  async getComponentsExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface) {
    return await this.componentRepository.getComponentsExcel(res, body, header);
  }

  async addComponentWithCobie(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    return await this.componentRepository.createComponent(file, header, buildingKey);
  }

  async multipleCreator(dtoArray: CreateComponentDto[], header: MainHeaderInterface) {
    return await this.componentRepository.multipleCreator(dtoArray, header);
  }

  async multipleDelete(idArray: ComponentDeleteDto, header) {
    return await this.componentRepository.multipleDelete(idArray, header);
  }

  async multipleGet(data: ComponentGetDto, header) {
    return await this.componentRepository.multipleGet(data, header);
  }

  async updateMainPropertyOfImageNodes(data: ImageGetDto, header) {
    return await this.componentRepository.updateMainPropertyOfImageNodes(data, header);
  }

  async addQrCodeToAllComponents(header) {
    return await this.componentRepository.addQrCodeToAllComponents(header);
  }

  async componentExample(createComponentDto: CreateComponentDto, header) {
    return await this.componentRepository.componentExample(createComponentDto, header);
  }

  async getComponentsWithSystems(header) {
    return await this.componentRepository.getComponentsWithSystems(header);
  }

  async changeDesigoComponentProperty(updateDesigoComponentPropertyDto: UpdateDesigoComponentProperty, header) {
    return await this.componentRepository.changeDesigoComponentProperty(updateDesigoComponentPropertyDto, header);
  }

  async updateComponentStructure(updateComponentStructureDto: any, header: any) {
    return await this.componentRepository.updateComponentStructure(updateComponentStructureDto, header);
  }

  async bulkUpdateComponentStructure(bulkUpdateDto: any, header: any) {
    for (const item of bulkUpdateDto.items) {
      await this.updateComponentStructure({ ...item, trId: 'tr_' + generateUuid() }, header);
    }
    return {
      message: 'Component structure updated successfully',
      status: 'success',
    };
  }

  async updateComponentsInStructureToNewLocation(updateComponentInStructureToNewLocationDto: any, header: any) {
    return await this.componentRepository.updateComponentsInStructureToNewLocation(
      updateComponentInStructureToNewLocationDto,
      header,
    );
  }

  async bulkUpdateComponentInStructureToNewLocation(bulkUpdateDto: any, header: any) {
    for (const item of bulkUpdateDto.items) {
      await this.updateComponentsInStructureToNewLocation({ ...item, trId: 'tr_' + generateUuid() }, header);
    }
    return {
      message: 'Component in structure to new location updated successfully',
      status: 'success',
    };
  }

  async multipleGetByCode(data: ComponentGetDtoCode, header) {
    return await this.componentRepository.multipleGetByCode(data, header);
  }
}
