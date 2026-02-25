import { Inject, Injectable } from '@nestjs/common';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';

import { ListStructureInterface } from 'src/common/interface/list.structure.lazyloading.interface';
import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';



@Injectable()
export class ListStructureService {
  constructor(
    @Inject(RepositoryEnums.LIST_STRUCTURES)
    private readonly listStructureRepository: ListStructureInterface<any>,
  ) {}
 
  async findLazyLoadingRoot(idsLabels: IdentifierLabelDto[], header) {
     return await this.listStructureRepository.findLazyLoadingRoot(idsLabels, header);
  };
  async findStructureFirstLevelNodes(lazyLoadingByIdDto:LazyLoadingByIdDto, header) {
    return await this.listStructureRepository.findStructureFirstLevelNodes(lazyLoadingByIdDto, header);
  };
  async getPath(lazyLoadingPathByIdAndLabelDto:LazyLoadingPathByIdAndLabelDto, header)  {
      return await  this.listStructureRepository.getPath(lazyLoadingPathByIdAndLabelDto,header);
  };
  async getPathFilterByIds(lazyLoadingPathByIdAndLabelDto:LazyLoadingPathByIdAndLabelDto, header)  {
    return await  this.listStructureRepository.getPathFilterByIds(lazyLoadingPathByIdAndLabelDto,header);
};
  async findStructuresOneLevel(labelDto: LabelDto, header) {

    return await this.listStructureRepository.findStructuresOneLevel(labelDto, header);

  }
 }