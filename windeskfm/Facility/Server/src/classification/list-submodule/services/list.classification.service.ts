import { Inject, Injectable } from '@nestjs/common';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ListClassificationInterface } from 'src/common/interface/list.classification.lazyloading.interface';
import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';



@Injectable()
export class ListClassificationService {
  constructor(
    @Inject(RepositoryEnums.LIST_CLASSIFICATIONS)
    private readonly listClassificationRepository: ListClassificationInterface<any>,
  ) {}
 
  async findLazyLoadingRoot(idsLabels: IdentifierLabelDto[], header) {
     return await this.listClassificationRepository.findLazyLoadingRoot(idsLabels, header);
  };
  async findClassificationFirstLevelNodes(lazyLoadingByIdDto:LazyLoadingByIdDto, header) {
    return await this.listClassificationRepository.findClassificationFirstLevelNodes(lazyLoadingByIdDto, header);
  };
  async getPath(lazyLoadingPathByIdAndLabelDto:LazyLoadingPathByIdAndLabelDto, header)  {
      return await  this.listClassificationRepository.getPath(lazyLoadingPathByIdAndLabelDto,header);
  };
  async getPathFilterByIds(lazyLoadingPathByIdAndLabelDto:LazyLoadingPathByIdAndLabelDto, header)  {
    return await  this.listClassificationRepository.getPathFilterByIds(lazyLoadingPathByIdAndLabelDto,header);
};
  async findClassificationsOneLevel(header) {

    return await this.listClassificationRepository.findClassificationsOneLevel(header);

  }
  async findRootByRealm(label:string, header) {
    return await this.listClassificationRepository.findRootByRealm(label, header);
  }
 }