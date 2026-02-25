import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  component_already_exists_inside_system,
  component_already_exists_inside_system_object,
  node_not_found,
  type_already_exists_inside_system,
  type_already_exists_inside_system_object,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { System } from '../entities/systems.entity';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SystemComponentInterface } from 'src/common/interface/system-component.interface';
import { SystemComponentRelationDto } from '../dto/component.relation.dto';
import { WrongIdProvided } from 'src/common/bad.request.exception';
import { AssetNotFoundException } from 'src/common/notFoundExceptions/not.found.exception';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { AscendingEnum } from 'src/common/const/pagination.enum';
import { fieldSorter } from '@signumtte/ifmcommon/dist';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Injectable()
export class SystemComponentRepository implements SystemComponentInterface<System> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly httpService: HttpRequestHandler,
  ) {}

  async findOneByRealmTotalCount(systemId: string, realm: string, language: string) {
    try {
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {}
  }

  async findOneByRealmAndRelationArrayTotalCount(systemId: string, realm: string, language: string) {
    try {
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayTotalCount(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {}
  }

  async findOneByRealmTotalCountByKey(systemKey: string, realm: string, language: string) {
    try {
      const system = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEM], {
        isDeleted: false,
        key: systemKey,
      });

      if (!system.length) {
        throw new AssetNotFoundException(systemKey);
      }

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        system[0].get('n').identity.low,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {}
  }

  async findOneByRealmAndRelationArrayTotalCountByKey(systemKey: string, realm: string, language: string) {
    try {
      const system = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEM], {
        isDeleted: false,
        key: systemKey,
      });

      if (!system.length) {
        throw new AssetNotFoundException(systemKey);
      }

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayTotalCount(
        system[0].get('n').identity.low,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        1,
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {}
  }

  //NEO4J REVISED
  async create(systemComponentRelationDto: SystemComponentRelationDto, header) {
    try {
      const { realm, authorization, language } = header;
      const { system_key, type_keys, component_keys } = systemComponentRelationDto;

      const systemNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEMS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false, key: system_key },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!systemNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      if (component_keys && component_keys.length) {
        for (let i = 0; i < component_keys.length; i++) {
          const componentNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false, realm },
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false, key: component_keys[i] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          if (componentNode['length'] > 0) {
            const isComponentExistsInSystem = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.SYSTEM],
              { isDeleted: false, key: systemNode[0]['_fields'][1].properties.key },
              [Neo4jLabelEnum.COMPONENT],
              { isDeleted: false, key: componentNode[0]['_fields'][1].properties.key },
              RelationName.SYSTEM_OF,
              { isDeleted: false },
              1,
            );

            const isComponentExistsWithTypeInSystem = await this.neo4jService.getParentByIdAndFilters(
              componentNode[0]['_fields'][1].identity.low,
              [Neo4jLabelEnum.COMPONENT],
              { isDeleted: false },
              [Neo4jLabelEnum.TYPE],
              { isDeleted: false },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );

            const hasSystemThisType = await this.neo4jService.findChildrensByIdAndFilters(
              systemNode[0]['_fields'][1].identity.low,
              [Neo4jLabelEnum.SYSTEM],
              { isDeleted: false },
              [Neo4jLabelEnum.TYPE],
              { key: isComponentExistsWithTypeInSystem['_fields'][0].properties.key },
              RelationName.TYPE_OF_SYSTEM,
              { isDeleted: false },
              1,
            );

            if (isComponentExistsInSystem.length >= 1 || hasSystemThisType.length >= 1) {
              throw new HttpException(
                component_already_exists_inside_system_object(
                  isComponentExistsInSystem[0]['_fields'][1].properties.name,
                ),
                400,
              );
            }

            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              systemNode[0].get('children').identity.low,
              [Neo4jLabelEnum.SYSTEM],
              { isDeleted: false },
              componentNode[0].get('children').identity.low,
              [Neo4jLabelEnum.COMPONENT],
              { isDeleted: false },
              RelationName.SYSTEM_OF,
              { isDeleted: false },
              RelationDirection.RIGHT,
            );
          }
        }
      } else if (type_keys && type_keys.length) {
        for (let j = 0; j < type_keys.length; j++) {
          const typeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false, realm },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false, key: type_keys[j] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          const isTypeExistsInSystem = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.SYSTEM],
            { isDeleted: false, key: systemNode[0]['_fields'][1].properties.key },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false, key: typeNode[0]['_fields'][1].properties.key },
            RelationName.TYPE_OF_SYSTEM,
            { isDeleted: false },
            1,
          );

          if (isTypeExistsInSystem.length >= 1) {
            throw new HttpException(
              type_already_exists_inside_system_object(isTypeExistsInSystem[0]['_fields'][1].properties.name),
              400,
            );
          }
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            systemNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SYSTEM],
            { isDeleted: false },
            typeNode[0]['_fields'][1].identity.low,
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            RelationName.TYPE_OF_SYSTEM,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        }
      } else if (code == CustomAssetError.COMPONENT_ALREADY_EXISTS_INSIDE_SYSTEM) {
        throw new component_already_exists_inside_system(error.response?.name);
      } else if (code == CustomAssetError.TYPE_ALREADY_EXISTS_INSIDE_SYSTEM) {
        throw new type_already_exists_inside_system(error.response?.name);
      } else {
        throw new HttpException(error, 400);
      }
    }
  }
  async delete(_parent_key: string, _children_keys: string[], header) {
    try {
      const { realm } = header;
      const selectedSystemNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false, key: _parent_key },
        [],
      );
      if (!selectedSystemNode.length) {
        throw new AssetNotFoundException(_parent_key);
      }
      //delete system_by relations in this database
      for (let i = 0; i < _children_keys.length; i++) {
        const releatedNodes = await this.neo4jService.findChildrensByLabelsAndFiltersAndRelationArray(
          [Neo4jLabelEnum.SYSTEM],
          { isDeleted: false, key: _parent_key },
          [],
          { isDeleted: false, key: _children_keys[i] },
          [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
          { isDeleted: false },
          '',
        );

        if (releatedNodes.length > 0) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            selectedSystemNode[0].get('n')['identity'].low,
            [Neo4jLabelEnum.SYSTEM],
            { isDeleted: false },
            releatedNodes[0]['_fields'][1].identity.low,
            [],
            { isDeleted: false },
            releatedNodes[0]['_fields'][2][0].type,
            { isDeleted: false },
            { isDeleted: true },
            RelationDirection.RIGHT,
          );
        }
      }
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_parent_key);
      } else {
        throw new HttpException(message, code);
      }
    }
  }
  //NEO4J REVISED

  async findComponentsIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    const { language, realm } = header;
    const systemNode = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false, key: key },
      [Neo4jLabelEnum.VIRTUAL],
    );
    if (!systemNode['length']) {
      throw new HttpException(node_not_found({}), 400);
    }
    neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

    const systemComponents = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
      systemNode[0].get('n').identity.low,
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false },
      [''],
      [Neo4jLabelEnum.COMPONENT],
      { isDeleted: false },
      [''],
      RelationName.SYSTEM_OF,
      { isDeleted: false },
      1,
      neo4jQuery,
    );

    const components = [];
    systemComponents.forEach((record) => {
      components.push(record.get('children').properties);
    });
    const totalCount = await this.findOneByRealmTotalCount(systemNode[0].get('n').identity.low, realm, language);
    const resultObject = { totalCount: totalCount, properties: components };

    return resultObject;
  }
  async findComponentsAndTypesIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    const { language, realm, authorization } = header;
    const systemNode = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false, key: key },
      [Neo4jLabelEnum.VIRTUAL],
    );
    if (!systemNode['length']) {
      throw new HttpException(node_not_found({}), 400);
    }
    neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

    const systemComponents = await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayWithPagination(
      systemNode[0].get('n').identity.low,
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false },
      [],
      [],
      { isDeleted: false },
      [Neo4jLabelEnum.SYSTEM],
      [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
      { isDeleted: false },
      1,
      neo4jQuery,
    );

    const children = await Promise.all(
      systemComponents.map(async (item) => {
        const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
          item.get('children').properties['id'],
          [Neo4jLabelEnum.COMPONENT],
          { isDeleted: false },
          ['Virtual'],
          { isDeleted: false },
          RelationName.LOCATED_IN,
          { isDeleted: false },
          1,
        );

        if (spaceNode.length > 0) {
          //let url = spaceNode[0].get('children').properties.url+'/thin';
          let url = spaceNode[0].get('children').properties.url;
          const space = await this.httpService.post(
            url,
            {
              identifier: spaceNode[0].get('children').properties.referenceId.toString(),
              label: spaceNode[0].get('children').properties.referenceLabel,
            },
            { authorization },
          );
          item.get('children').properties['space'] = space;
        }
        return item.get('children').properties;
      }),
    );

    // const components = [];
    // systemComponents.forEach((record) => {
    //   components.push(record.get('children').properties);
    // });
    const totalCount = await this.findOneByRealmTotalCount(systemNode[0].get('n').identity.low, realm, language);
    //const resultObject = { totalCount: totalCount, properties: components };
    const resultObject = { totalCount: totalCount, properties: children };
    return resultObject;
  }
  ////////////////////////////////////////////////////////////////////////
  async findWithSearchString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {}
  }

  async findWithSearchStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringAndRelationArray(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {}
  }
  // async findWithSearchStringByColumn(
  //   systemId: string,
  //   realm: string,
  //   language: string,
  //   neo4jQuery: PaginationParams,
  //   searchColumn: string,
  //   searchString: string,
  //   searchType: SearchType = SearchType.CONTAINS,
  // ) {
  //   try {
  //     // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
  //     const systemNode = await this.neo4jService.findByIdAndFilters(
  //       +systemId,
  //       [Neo4jLabelEnum.SYSTEM],
  //       { isDeleted: false },
  //       [],
  //     );
  //     if (!systemNode.properties) {
  //       throw new AssetNotFoundException(systemId);
  //     }

  //     neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
  //     const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
  //       +systemId,
  //       systemNode.labels,
  //       { isDeleted: false },
  //       [Neo4jLabelEnum.COMPONENT],
  //       { isDeleted: false },
  //       [],
  //       RelationName.SYSTEM_OF,
  //       { isDeleted: false },
  //       '',
  //       neo4jQuery,
  //       searchColumn,
  //       searchString,
  //       searchType,
  //     );
  //     const children = matchedNodes.map((item) => {
  //       item.get('children').properties['id'] = item.get('children').identity.low;
  //       return item.get('children').properties;
  //     });

  //     const finalResponse = { ...systemNode.properties, children };

  //     return finalResponse;
  //   } catch (error) {}
  // }
  /////////////////////////////////////////////
  async findWithSearchStringAndRelationArrayByColumn(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnAndRelationArray(
        +systemId,
        systemNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        1,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {
      console.log(error);
    }
  }

  async searchByStringBySpecificColumnAndRelationArray(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationNames: string[],
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchColumn = '',
    searchString = '',
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const children =
        await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayWithPaginationAndSearcStringBySpecificColumn(
          rootId,
          rootLabels,
          rootFilters,
          childrenLabels,
          childerenFilters,
          exclutedLabelsForChildren,
          relationNames,
          relationFilters,
          relationDepth,
          neo4jQuery,
          searchColumn,
          searchString,
          searchType,
        );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  ////////////////////////////////////////////////////////////////
  async findWithSearchStringOrderSearchedString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
        paginationParam,
        searchString,
      );

      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }
      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {}
  }
  async findWithSearchStringOrderSearchedStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringAndRelationArray(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
        paginationParam,
        searchString,
      );

      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }
      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {}
  }
  // async findWithSearchStringByColumnOrderSearchedString(
  //   systemId: string,
  //   realm: string,
  //   language: string,
  //   neo4jQuery: PaginationParams,
  //   searchColumn: string,
  //   searchString: string,
  //   searchType: SearchType,
  //   searchedStringTotalCount: number,
  // ) {
  //   try {
  //     // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
  //     const systemNode = await this.neo4jService.findByIdAndFilters(
  //       +systemId,
  //       [Neo4jLabelEnum.SYSTEM],
  //       { isDeleted: false },
  //       [],
  //     );
  //     if (!systemNode.properties) {
  //       throw new AssetNotFoundException(systemId);
  //     }

  //     const paginationParam: PaginationParams = {
  //       skip: 0,
  //       limit: searchedStringTotalCount,
  //       page: 1,
  //       orderBy: AscendingEnum.ASCENDING,
  //     };

  //     neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
  //     const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
  //       systemNode.identity.low,
  //       systemNode.labels,
  //       { isDeleted: false },
  //       [Neo4jLabelEnum.COMPONENT],
  //       { isDeleted: false },
  //       [],
  //       RelationName.SYSTEM_OF,
  //       { isDeleted: false },
  //       '',
  //       paginationParam,
  //       searchColumn,
  //       searchString,
  //       searchType,
  //     );
  //     let children = matchedNodes.map((item) => {
  //       item.get('children').properties['id'] = item.get('children').identity.low;
  //       return item.get('children').properties;
  //     });
  //     let orderByColumn: string[] = [];
  //     if (!Array.isArray(neo4jQuery.orderByColumn)) {
  //       orderByColumn = [neo4jQuery.orderByColumn];
  //     } else {
  //       orderByColumn = neo4jQuery.orderByColumn;
  //     }

  //     children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

  //     children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

  //     const finalResponse = { ...systemNode.properties, children };

  //     return finalResponse;
  //   } catch (error) {}
  // }

  async findWithSearchStringByColumnOrderSearchedStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+systemId, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +systemId,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(systemId);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnAndRelationArray(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
        paginationParam,
        searchColumn,
        searchString,
        searchType,
      );
      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...systemNode.properties, children };

      return finalResponse;
    } catch (error) {}
  }
  async findWithSearchStringTotalCount(system_id: string, realm: string, language: string, searchString: string) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+system_id, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +system_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(system_id);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
  }

  async findWithSearchStringAndRelationArrayTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchString: string,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+system_id, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +system_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(system_id);
      }
      const totalCount = await this.searchStringRepository.searchByStringAndRelationArrayTotalCount(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
  }

  async findWithSearchStringByColumnAndRelationArrayTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+system_id, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +system_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(system_id);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnAndRelationArrayTotalCount(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        [RelationName.SYSTEM_OF, RelationName.TYPE_OF_SYSTEM],
        { isDeleted: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {}
  }
  async findWithSearchStringByColumnTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      // const systemNode = await this.neo4jService.findByIdAndFilters(+system_id, { isDeleted: false });
      const systemNode = await this.neo4jService.findByIdAndFilters(
        +system_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
      );
      if (!systemNode.properties) {
        throw new AssetNotFoundException(system_id);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        systemNode.identity.low,
        systemNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {}
  }
}
