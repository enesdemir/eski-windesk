import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { ListComponentInterface } from 'src/common/interface/list.component.interface';
import { Component } from 'src/component/entities/component.entity';

@Injectable()
export class ListComponentRepository implements ListComponentInterface<Component> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}

  async findWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    filterColumn,
    filterColumnIds,
  ) {
    try {
      // const { realm } = header;
      // const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
      //   realm,
      //   isDeleted: false,
      // });
      // if (!contactNode.length) {
      //   throw new FacilityStructureNotFountException(realm);
      // }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnAndParentFilter(
        filterColumnIds,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        item.get('children').properties['labels'] = item.get('children').labels;
        item.get('children').properties['typeId'] = item.get('parent').identity.low;
        item.get('children').properties['typeLabels'] = item.get('parent').labels;
        item.get('children').properties['typeName'] = item.get('parent').properties.name;
        return item.get('children').properties;
      });

      // const finalResponse = { ...contactNode[0].get('n').properties, children };
      const finalResponse = { children };

      return finalResponse;
    } catch (error) {}
  }
}
