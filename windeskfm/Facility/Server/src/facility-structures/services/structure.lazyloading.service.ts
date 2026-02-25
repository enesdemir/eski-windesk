import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { FacilityLazyLoadingInterface } from 'src/common/interface/facility.lazyloading.interface';
import { LazyLoadingByKeyDto } from '../dto/lazy.loading.dto';
import { RedisService } from 'src/redis/service/redis.service';

@Injectable()
export class StructureLazyLoadingService {
  constructor(
    @Inject(RepositoryEnums.FACILITY_STRUCTURE_LAZY_LOADING)
    private readonly facilityStructureRepository: FacilityLazyLoadingInterface,

    private readonly redisService: RedisService,
  ) {}

  async getPath(lazyLoadingPathDto: LazyLoadingPathDto, header) {
    return await this.facilityStructureRepository.getPath(lazyLoadingPathDto, header);
  }

  async getPathByKey(lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, header) {
    return await this.facilityStructureRepository.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

  async getPathById(lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, header) {
    return await this.facilityStructureRepository.getPathById(lazyLoadingPathByIdDto, header);
  }

  findRoot(header) {
    return this.facilityStructureRepository.findRootByRealm(header);
  }

  findChildrensByKey(lazyLoadingByKeyDto: LazyLoadingByKeyDto, header) {
    return this.facilityStructureRepository.findChildrensByKey(lazyLoadingByKeyDto, header);
  }

  async getTree(header) {
    try {
      if (!header?.realm) throw new Error('Realm is required');
      const cacheKey = `facility_structures_tree_${header?.realm}`;
      const cachedResult = await this.redisService.get(cacheKey);
      if (cachedResult) {
        return JSON.parse(cachedResult);
      }
      const result = await this.facilityStructureRepository.getTree(header);

      await this.redisService.setWithExpiry(cacheKey, JSON.stringify(result), 15 * 60);

      return result;
    } catch (error) {
      throw new InternalServerErrorException(error?.message);
    }
  }

  /**
   * Returns all parents (and the node itself) of a given structure id as a flat ordered list.
   * No caching or realm handling is applied here – it simply delegates to the repository.
   */
  async getAllParentsOfAnyGivenStructureId(structureId: number) {
    try {
      return await this.facilityStructureRepository.getAllParentsOfAnyGivenStructureId(structureId);
    } catch (error) {
      throw new InternalServerErrorException(error?.message);
    }
  }

  async clearTreeCache(header) {
    try {
      if(!header?.realm) throw new Error("Realm is required");
      const cacheKey = `facility_structures_tree_${header.realm}`;
      await this.redisService.delete(cacheKey);
      return { message: 'Tree cache cleared' };
    } catch (error) {
      throw new InternalServerErrorException(error?.message);
    }
  }
}
