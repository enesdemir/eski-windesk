import { HttpServer, Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { GeciciInterface } from 'src/common/interface/gecici.interface';
import { TypeInterface } from 'src/common/interface/type.interface';
import { CreateTypesDto, TypeGetDto } from '../dto/create.types.dto';
import { UpdateTypesDto } from '../dto/update.tpes.dto';
import { VirtualNodeDto } from '../dto/virtual.node.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { CacheService } from 'src/cache/cache.service';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
@Injectable()
export class TypesService {
  constructor(
    @Inject(RepositoryEnums.TYPES)
    private readonly typesRepository: TypeInterface<any>,
    private readonly httpService: HttpRequestHandler,
    private readonly cacheService: CacheService,
    private readonly neo4jService: Neo4jService,
  ) {}
  async create(createAssetDto: any, header, files?: Array<Express.Multer.File>) {
    return await this.typesRepository.create(createAssetDto, header, files);
  }

  async getMobileAllTypesWithMeasurementUnitAndAmount(superset, header, neo4jQuery) {
    // Mobile API için getAllTypes yerine direkt findOneByRealm kullan (flag olmadan)
    // Çünkü mobile API'de material name ekleme ve filtreleme mantığı gerekebilir
    const typesResult = await this.typesRepository.findOneByRealm(superset, header, neo4jQuery);
    let types = typesResult.children.map(({ id, labels, ...properties }) => ({ id, labels, properties }));
    types = await Promise.all(
      types.map(async (item) => {
        const measurementUnit = await this.getTypeMeasurementUnit({
          typeId: item.id,
          userLanguage: header.language,
        });
        let materials = await this.getTypesMaterials({
          typeId: item.id,
          superSet: item.properties.superSet as unknown as Neo4jLabelEnum,
        });

        let amount = 0.0;

        for (let material of materials) {
          const wareHouses = await this.getMaterialWarehouses({
            materialId: `${material.id}`,
            materialLabels: material.labels,
            headers: header,
          });
          for (let wareHouse of wareHouses) {
            for (let relationship of wareHouse.relationships) {
              amount += relationship?.amount ?? 0.0;
            }
          }
        }

        return {
          id: item.id,
          labels: item.labels,
          name: item.properties.name,
          measurementUnit: measurementUnit.properties.name,
          amount,
        };
      }),
    );
    return types;
  }

  findOneByRealm(superset, header, neo4jQuery) {
    return this.typesRepository.findOneByRealm(superset, header, neo4jQuery);
  }

  update(id: string, updateAssetDto: UpdateTypesDto, header, files?: Array<Express.Multer.File>) {
    return this.typesRepository.update(id, updateAssetDto, header, files);
  }

  remove(id: string, header) {
    return this.typesRepository.delete(id, header);
  }

  async findOneNode(key: string, header) {
    return await this.typesRepository.findByKey(key, header);
  }

  async findOneNodeById(id: string, header) {
    return await this.typesRepository.findOneNodeById(id, header);
  }

  async findNodesByRealm(superset, header, neo4jQuery) {
    const {
      user: { id },
    } = header;

    const data = await this.cacheService.get(
      'findNodesByRealm',
      id,
      neo4jQuery.superSet,
      neo4jQuery.page,
      neo4jQuery.limit,
    );

    // const data = await this.cacheService.get('findNodesByRealm',id,neo4jQuery.page,neo4jQuery.limit);

    if (data != null) return data;
    else {
      const data = await this.typesRepository.findOneByRealm(superset, header, neo4jQuery);
      await this.cacheService.set(data, 'findNodesByRealm', id, [neo4jQuery.page, neo4jQuery.limit], 1000);
      return data;
    }
  }
  findNodesTotalCount(superSet, header) {
    return this.typesRepository.findOneByRealmTotalCount(superSet, header);
  }

  findWithSearchString(superset, header, neo4jQuery, searchString) {
    return this.typesRepository.findWithSearchString(superset, header, neo4jQuery, searchString);
  }

  findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString) {
    return this.typesRepository.findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString);
  }
  findWithSearchStringByColumnLimitedById(
    searchDto,
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
  ) {
    return this.typesRepository.findWithSearchStringByColumnLimitedById(
      searchDto,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }
  findWithSearchStringTotalCount(superSet, header, searchString) {
    return this.typesRepository.findWithSearchStringTotalCount(superSet, header, searchString);
  }

  findWithSearchStringByColumn(superSet, header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.typesRepository.findWithSearchStringByColumn(
      superSet,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery,
    searchString,
    searchedStringTotalCount,
  ) {
    return this.typesRepository.findWithSearchStringWithSearchedStringTotalCount(
      superSet,
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    searchedStringTotalCount,
  ) {
    return this.typesRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      superSet,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(superSet, header, searchColumn, searchString, searchType: SearchType) {
    return this.typesRepository.findWithSearchStringByColumnTotalCount(
      superSet,
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async getTypesExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface) {
    return await this.typesRepository.getTypesExcel(res, body, header);
  }

  async addTypeWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    return await this.typesRepository.addTypeWithCobie(file, header);
  }

  async findAllTypes(header: MainHeaderInterface) {
    return await this.typesRepository.findAllTypes(header);
  }

  async findAllComponentByTypeId(header: MainHeaderInterface, typeId: string) {
    return await this.typesRepository.findAllComponentByTypeId(header, typeId);
  }

  async multipleGet(data: TypeGetDto, header) {
    return await this.typesRepository.multipleGet(data, header);
  }

  async getExternalNodeById(id: string, header) {
    return await this.typesRepository.getExternalNodeById(id, header);
  }

  async getVirtualNodeForWintegration(data: VirtualNodeDto, header) {
    return await this.typesRepository.getVirtualNodeForWintegration(data, header);
  }

  async getAllTypes(superset, header, neo4jQuery) {
    // Mark this as GraphQL query to skip N+1 queries in findOneByRealm
    const optimizedQuery = { ...neo4jQuery, _skipMaterialQueries: true };
    const types = await this.typesRepository.findOneByRealm(superset, header, optimizedQuery);
    return types.children.map(({ id, labels, ...properties }) => ({ id, labels, properties }));
  }

  async getAllTypesBySearchString(superset, header, neo4jQuery, searchString) {
    const types = await this.typesRepository.findWithSearchStringByColumn(
      superset,
      header,
      neo4jQuery,
      'name',
      searchString,
      SearchType.CONTAINS,
    );
    return types.children.map(({ id, labels, ...properties }) => ({ id, labels, properties }));
  }

  async getType(superset, header, neo4jQuery) {
    const types = await this.typesRepository.findOneByRealm(superset, header, neo4jQuery);
    return types.children.map(({ id, labels, ...properties }) => ({ id, labels, properties }));
  }

  /**
   * OPTIMIZED: Batch loading for materials - fetches all materials for multiple types in a single query
   */
  async getTypesMaterialsBatch(
    typeIds: string[],
    superSet: Neo4jLabelEnum,
  ): Promise<Map<string, any[]>> {
    if (!typeIds || typeIds.length === 0) {
      return new Map();
    }

    console.log(`[TypesService] Batch fetching materials for ${typeIds.length} types (superSet: ${superSet})`);
    const startTime = Date.now();
    
    const materialsMap = await this.typesRepository.getRelatedNodesBatch({
      sourceNodeIds: typeIds,
      sourceNodeLabels: [Neo4jLabelEnum.TYPE],
      relationLabel: RelationName.PARENT_OF,
      targetNodeLabels: [superSet],
    });

    const duration = Date.now() - startTime;
    console.log(`[TypesService] Batch fetch completed in ${duration}ms, returned ${materialsMap.size} type-material mappings`);

    return materialsMap;
  }

  /**
   * OPTIMIZED: Batch loading for measurement units - fetches all measurement units for multiple types in a single query
   * Returns Map<string, any> where each value is a single measurement unit (not array)
   */
  async getTypesMeasurementUnitsBatch(
    typeIds: string[],
    userLanguage: string,
  ): Promise<Map<string, any>> {
    if (!typeIds || typeIds.length === 0) {
      return new Map();
    }

    const measurementUnitsArrayMap = await this.typesRepository.getRelatedNodesBatch({
      sourceNodeIds: typeIds,
      sourceNodeLabels: [Neo4jLabelEnum.TYPE],
      relationLabel: RelationName.MEASUREMENT_UNIT_BY,
      targetNodeLabels: [Neo4jLabelEnum.MEASUREMENT_UNIT],
      userLanguage,
    });

    // Convert Map<string, any[]> to Map<string, any> (take first element or null)
    const measurementUnitsMap = new Map<string, any>();
    for (const [typeId, units] of measurementUnitsArrayMap.entries()) {
      measurementUnitsMap.set(typeId, units.length > 0 ? units[0] : null);
    }

    return measurementUnitsMap;
  }

  async getTypesMaterials({ typeId, superSet }: { typeId: string; superSet: Neo4jLabelEnum }) {
    const materials = await this.typesRepository.getRelatedNodes({
      sourceNodeId: typeId,
      sourceNodeLabels: [Neo4jLabelEnum.TYPE],
      relationLabel: RelationName.PARENT_OF,
      targetNodeLabels: [superSet],
    });

    if (materials?.length > 0) {
      // Warehouse koşulu kaldırıldığı için count'u relationship'ten değil properties'ten al
      materials[0].nodes.properties.count = materials[0].nodes.properties.count ?? 0.0;
    }

    return materials
      .map((item) => item.nodes)
      .map(({ identity, ...data }) => {
        return { id: identity, ...data };
      });
  }

  async getMaterialWarehouses({
    materialId,
    materialLabels,
    headers,
  }: {
    materialId: string;
    materialLabels: string[];
    headers: any;
  }) {
    try {
      const { authorization } = headers;
      const url = `${process.env.FACILITY_URL}/warehouse/material/all-warehouses`;
      return await this.httpService.post(
        url,
        {
          materialId,
          materialLabels,
        },
        { authorization },
      );
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  async getTypeMeasurementUnit({ typeId, userLanguage }: { userLanguage: string; typeId: string }) {
    const record = await this.typesRepository.getRelatedNodes({
      sourceNodeId: typeId,
      sourceNodeLabels: [Neo4jLabelEnum.TYPE],
      targetNodeLabels: [Neo4jLabelEnum.MEASUREMENT_UNIT],
      relationLabel: RelationName.MEASUREMENT_UNIT_BY,
    });
    return record.map((item) => item.nodes).find((item) => item.properties.language === userLanguage);
  }

  async typeExample(createTypesDto: CreateTypesDto, header) {
    return await this.typesRepository.typeExample(createTypesDto, header);
  }
}
