import { HttpException, Injectable, Logger } from '@nestjs/common';

import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { node_not_found } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { FacilityLazyLoadingInterface } from 'src/common/interface/facility.lazyloading.interface';
import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';

@Injectable()
export class AllStructureLazyLoadingRepository implements FacilityLazyLoadingInterface {
  constructor(private readonly lazyLoadingDealer: LazyLoadingRepository, private readonly neo4jService: Neo4jService) {}

  private readonly logger = new Logger(AllStructureLazyLoadingRepository.name);


  async getPathById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header: any) {
    try {
      const { id, leafType, nodeLabels } = lazyLoadingPathByKeyDto;

      const { realm } = header;
      //const node = await this.neo4jService.findByIdAndFilters(+id, rootLabels, { isDeleted: false });

      // if (!node.length) {
      //   throw new HttpException(node_not_found({ id }), 400);
      // }

      const parents = await (
        await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +id,
          nodeLabels,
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

      const tree = await this.lazyLoadingDealer.loadByPathById(
        'FacilityStructure',
        { realm, isDeleted: false },
        leafType,
        parents,
        { isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      let selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;
      return tree;
    } catch (error) {}
  }

  async getPathWithJointSpacesById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header: any) {
    try {
      const { id, leafType, nodeLabels } = lazyLoadingPathByKeyDto;

      const { realm } = header;
      //const node = await this.neo4jService.findByIdAndFilters(+id, rootLabels, { isDeleted: false });

      // if (!node.length) {
      //   throw new HttpException(node_not_found({ id }), 400);
      // }

      const parents = await (
        await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +id,
          nodeLabels,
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

      const tree = await this.lazyLoadingDealer.loadByPathById(
        'FacilityStructure',
        { realm, isDeleted: false },
        leafType,
        parents,
        { isDeleted: false },
        [''],
        { isDeleted: false },
        { isDeleted: false },
        ['Zones'],
        ['Zones'],
      );
      let selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;
      return tree;
    } catch (error) {}
  }

  async getPathByKey(lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, header: any) {
    try {
      const { key, leafType, childrenLabels, rootLabels } = lazyLoadingPathByKeyDto;
      const { realm } = header;
      const node = await this.neo4jService.findByLabelAndFilters([], { key });
      if (!node.length) {
        throw new HttpException(node_not_found({ key }), 400);
      }

      const parents = await (
        await this.neo4jService.findChildrensByLabelAndNotLabels(
          [],
          {},
          ['Root', 'FacilityStructure'],
          [],
          { key },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        )
      )
        // await this.neo4jService.findChildrensByLabelsAndFiltersWithNotLabels([], {}, [], { key }, [
        //   'Root',
        //   'FacilityStructure',
        // ])
        .map((item) => item.get('parent').properties.key)
        .reverse();

      const tree = await this.lazyLoadingDealer.loadByPath(
        parents,
        'FacilityStructure',
        leafType,
        rootLabels,
        { realm, isDeleted: false },
        childrenLabels,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      return tree;
    } catch (error) {}
  }

  async findRootByRealm(header) {
    try {
      const { realm } = header;
      const tree = await this.lazyLoadingDealer.loadByLabel(
        'FacilityStructure',
        { realm, isDeleted: false },
        'Space',
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
        [''],
        header,
      );
      console.log(tree);
      return tree;
    } catch (error) {}
  }

  async getPath(lazyLoadingPathDto: LazyLoadingPathDto, header) {
    try {
      const { realm, language } = header;
      const { path } = lazyLoadingPathDto;

      const tree = await this.lazyLoadingDealer.loadByPath(
        path,
        'FacilityStructure',
        'Space',
        [''],
        { realm, isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      return tree;
    } catch (error) {}
  }

  //REVISED FOR NEW NEO4J
  async findChildrensByKey(lazyLoadingByKeyDto: LazyLoadingByKeyDto, header) {
    try {
      const { key, childrenLabels, leafType, rootLabels } = lazyLoadingByKeyDto;
      const tree = await this.lazyLoadingDealer.loadByKey(
        key,
        leafType,
        rootLabels,
        { isDeleted: false, canDisplay: true },
        childrenLabels,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false },
      );
      return tree;
    } catch (error) {}
  }
}
