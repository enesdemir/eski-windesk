import { Inject, Injectable } from '@nestjs/common';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ListComponentInterface } from 'src/common/interface/list.component.interface';
import { ListSpareInterface } from 'src/common/interface/list.spare.interface';

@Injectable()
export class ListSpareService {
  constructor(
    @Inject(RepositoryEnums.LIST_SPARE)
    private readonly listSpareRepository: ListSpareInterface<any>,
  ) {}

  findWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    filterColumn,
    filterColumnIds,
  ) {
    return this.listSpareRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      filterColumn,
      filterColumnIds,
    );
  }
}
