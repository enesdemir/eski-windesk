import { HttpException, Injectable } from '@nestjs/common';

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
export class ZoneLazyLoadingRepository implements FacilityLazyLoadingInterface {
  constructor(private readonly lazyLoadingDealer: LazyLoadingRepository, private readonly neo4jService: Neo4jService) {}
  getPathById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header: any) {
    throw new Error('Method not implemented.');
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
        .map((item) => item.get('parent').properties.key)
        .reverse();

      const tree = await this.lazyLoadingDealer.loadByPath(
        parents,
        'FacilityStructure',
        leafType,
        rootLabels,
        { realm, isDeleted: false },
        childrenLabels,
        { isDeleted: false },
        { isDeleted: false },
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
        'Building',
        { isDeleted: false },
        { isDeleted: false },
        ['JointSpaces'],
        { header },
      );
      return tree;
    } catch (error) {}
  }

  async getPath(lazyLoadingPathDto: LazyLoadingPathDto, header) {
    try {
      const { realm } = header;
      const { path } = lazyLoadingPathDto;

      const tree = await this.lazyLoadingDealer.loadByPath(
        path,
        'FacilityStructure',
        'Space',
        [''],
        { realm, isDeleted: false },
        [''],
        { isDeleted: false },
        { isDeleted: false },
        [],
        ['JointSpaces'],
      );
      return tree;
    } catch (error) {}
  }

  //REVISED FOR NEW NEO4J
  async findChildrensByKey(lazyLoadingByKey: LazyLoadingByKeyDto, header) {
    try {
      const { key, leafType, childrenLabels, rootLabels } = lazyLoadingByKey;
      const tree = await this.lazyLoadingDealer.loadByKey(
        key,
        leafType,
        rootLabels,
        { isDeleted: false },
        childrenLabels,
        { isDeleted: false },
        { isDeleted: false },
        ['JointSpaces'],
      );
      return tree;
    } catch (error) {}
  }
}
