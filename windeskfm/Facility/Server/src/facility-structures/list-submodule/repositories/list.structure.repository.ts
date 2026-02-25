import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { ListStructureInterface } from 'src/common/interface/list.structure.lazyloading.interface';

import { RelationName } from 'src/common/const/relation.name.enum';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Injectable()
export class ListStructureRepository implements ListStructureInterface<any> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly lazyLoadingDealer: LazyLoadingRepository,
    private readonly httpService: HttpRequestHandler,
  ) {}
  async findLazyLoadingRoot(idsLabels: IdentifierLabelDto[], header) {
    try {
      const { realm } = header;
      const tree = await this.lazyLoadingDealer.loadByLabelAndChildrenIdsAndLabels(
        Neo4jLabelEnum.FACILITY_STRUCTURE,
        { realm, isDeleted: false },
        Neo4jLabelEnum.SPACE,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
        [''],
        header,
        idsLabels,
      );
      await Promise.all(
        tree.children.map(async (item) => {
          if (!item.labels.includes(Neo4jLabelEnum.BUILDING)) {
            const roots = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
              item.id,
              item.labels,
              { isDeleted: false },
              [],
              { isDeleted: false },
              [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.ROOT],
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
            );
            if (roots.length > 0) {
              let path = '';
              roots.map((item1) => {
                path = item1.get('parent').properties.name + '/' + path;
              });
              path = path + '/' + item.name;
              item.name = path;
            }
          }
        }),
      );

      return tree;
    } catch (error) {}
  }
  async findStructureFirstLevelNodes(lazyLoadingByIdDto: LazyLoadingByIdDto, header) {
    try {
      const { id, childrenLabels, leafType, rootLabels } = lazyLoadingByIdDto;
      const tree = await this.lazyLoadingDealer.loadById(
        +id,
        leafType,
        rootLabels,
        { isDeleted: false, canDisplay: true },
        childrenLabels,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false },
        [],
      );

      return tree;
    } catch (error) {}
  }

  async getPathFilterByIds(lazyLoadingPathByIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, header) {
    try {
      let { variableName, formCode, idsLabels, leafType } = lazyLoadingPathByIdAndLabelDto;
      const { realm, language, authorization } = header;

      const winformTypePropertiesUrl = `${process.env.WINFORM_URL}/label/code/properties`;
      const formProperties = await this.httpService.post(
        winformTypePropertiesUrl,
        {
          label: ['Tasks'],
          code: formCode,
        },
        { authorization },
      );
      const formProperty = formProperties['type'].children.filter((item) => item.variableName == variableName);
      const formIdsLabels = JSON.parse(formProperty[0].structureParameters);

      let dublicateParents = await (
        await this.neo4jService.getParentByIdsLabelsAndFiltersWithExcludedLabels(
          idsLabels,
          { isDeleted: false },
          [],
          { isDeleted: false },
          ['Root'],
          RelationName.PARENT_OF,
          {},
          '',
        )
      )
        .map((item) => item.get('parent'))
        .reverse();

      let formDublicateParents = await (
        await this.neo4jService.getParentByIdsLabelsAndFiltersWithExcludedLabels(
          formIdsLabels,
          { isDeleted: false },
          [],
          { isDeleted: false },
          ['Root'],
          RelationName.PARENT_OF,
          {},
          '',
        )
      )
        .map((item) => item.get('parent'))
        .reverse();

      await Promise.all(
        formIdsLabels.map(async (item) => {
          // if (item.label.includes('Building')) {
          const building = await this.neo4jService.findByIdAndFilters(
            +item.identifier,
            item.label,
            { isDeleted: false },
            [],
          );
          formDublicateParents.push(building);
          // }
        }),
      );

      await Promise.all(
        idsLabels.map(async (item) => {
          // if (item.label.includes('Building')) {
          const building = await this.neo4jService.findByIdAndFilters(
            +item.identifier,
            [item.label],
            { isDeleted: false },
            [],
          );
          dublicateParents.push(building);
          // }
        }),
      );

      await Promise.all(
        formIdsLabels.map(async (item) => {
          const childs = await this.neo4jService.findChildrensByIdAndFilters(
            +item.identifier,
            item.label,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          childs.map(async (item1) => {
            formDublicateParents.push(item1.get('children'));
          });
        }),
      );

      let parents: any = [];
      dublicateParents.forEach((item) => {
        let i = 0;
        parents.forEach((item1) => {
          if (item.identity.low == item1.identity.low) {
            i = 1;
          }
        });
        if (i == 0) {
          parents.push(item);
          i = 0;
        }
      });

      let parentIdS = parents.map((item) => {
        return item.identity.low;
      });

      let formParents: any = [];
      formDublicateParents.forEach((item) => {
        let i = 0;
        formParents.forEach((item1) => {
          if (item.identity.low == item1.identity.low) {
            i = 1;
          }
        });
        if (i == 0) {
          formParents.push(item);
          i = 0;
        }
      });

      let formParentIdS = formParents.map((item) => {
        return item.identity.low;
      });

      //  await Promise.all(
      //  parentIdS.map(async (item) => {
      //     let i = 0;
      //     formParentIdS.forEach((item1) => {
      //          if (item == item1) {
      //             i = 1;
      //          }
      //     });
      //     if (i == 0)  {
      //       formParentIdS.push(item);
      //     }

      //   }),
      //  );

      //  await Promise.all(
      //   parents.map(async (item) => {
      //      let i = 0;
      //      formParents.forEach((item1) => {
      //           if (item.identity.low == item1.identity.low) {
      //              i = 1;
      //           }
      //      });
      //      if (i == 0)  {
      //       formParents.push(item);
      //      }

      //    }),
      //   );

      const formParentIdSStr = formParentIdS.map((item) => {
        return item.toString();
      });
      const tree = await this.lazyLoadingDealer.loadByPathByIdAndParentIds(
        'FacilityStructure',
        { realm, isDeleted: false },
        leafType,
        formParents,
        { isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
        [],
        [],
        formParentIdSStr,
      );
      let selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;

      let nodes = {};
      await Promise.all(
        idsLabels.map(async (item) => {
          let node = await this.neo4jService.findByIdAndFilters(
            +item.identifier,
            [item.label],
            { isDeleted: false },
            [],
          );
          nodes[node.properties.key] = true;
        }),
      );
      tree['selectedNode'] = nodes;

      return tree;
    } catch (error) {}
  }

  async getPath(lazyLoadingPathByIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, header) {
    try {
      const { idsLabels, leafType } = lazyLoadingPathByIdAndLabelDto;
      const { realm } = header;

      if (idsLabels.length > 0) {
        await Promise.all(
          idsLabels.map(async (item) => {
            const parent = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
              +item.identifier,
              [item.label],
              { isDeleted: false },
              [Neo4jLabelEnum.FACILITY_STRUCTURE],
              { isDeleted: false, realm },
              [],
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
            );
            if (parent.length == 0) {
              throw new HttpException({ message: 'Main Root not found' }, 404);
            }
          }),
        );
      }

      const dublicateParents = await (
        await this.neo4jService.getParentByIdsLabelsAndFiltersWithExcludedLabels(
          idsLabels,
          { isDeleted: false },
          [],
          { isDeleted: false },
          ['Root', 'FacilityStructure'],
          RelationName.PARENT_OF,
          {},
          '',
        )
      )
        .map((item) => item.get('parent'))
        .reverse();

      let parents = [];
      dublicateParents.forEach((item) => {
        let i = 0;
        parents.forEach((item1) => {
          if (item.identity.low == item1.identity.low) {
            i = 1;
          }
        });
        if (i == 0) {
          parents.push(item);
          i = 0;
        }
      });

      const tree = await this.lazyLoadingDealer.loadByPathById(
        'FacilityStructure',
        { realm, isDeleted: false },
        leafType,
        parents,
        { isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
        [],
        [],
      );
      let selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;

      let nodes = {};
      await Promise.all(
        idsLabels.map(async (item) => {
          let node = await this.neo4jService.findByIdAndFilters(
            +item.identifier,
            [item.label],
            { isDeleted: false },
            [],
          );
          nodes[node.properties.key] = true;
        }),
      );
      tree['selectedNode'] = nodes;

      return tree;
    } catch (error) {}
  }

  async findStructuresOneLevel(labelDto: LabelDto, header) {
    try {
      const { realm } = header;
      const nodes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, realm },
        labelDto.label,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (nodes.length == 0) {
        throw new HttpException({ message: 'Main Root not found' }, 404);
      }
      const children = nodes.map((item) => {
        item.get('children').properties.id = item.get('children').identity.low;
        item.get('children').properties.labels = item.get('children').labels;
        return item.get('children').properties;
      });
      nodes[0].get('parent').properties.id = nodes[0].get('parent').identity.low;
      nodes[0].get('parent').properties.labels = nodes[0].get('parent').labels;
      return { ...nodes[0].get('parent').properties, children };
    } catch (error) {
      console.log(error);
    }
  }
}
