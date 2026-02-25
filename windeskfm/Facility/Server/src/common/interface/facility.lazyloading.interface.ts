import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';
import { LazyLoadingPathDto } from '../dto/lazy.loading.path.dto';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByKeyDto } from '../dto/lazy.loading.path.key.dto ';

export interface FacilityLazyLoadingInterface {
  getPath(lazyLoadingPathDto: LazyLoadingPathDto, header): any;
  findRootByRealm(header): any;
  findChildrensByKey(lazyLoadingByKeyDto: LazyLoadingByKeyDto, header);
  getPathByKey(lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, header);
  getPathById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header);
  getTree?(header): any;
  getAllParentsOfAnyGivenStructureId?(structureId: number): any;
}
