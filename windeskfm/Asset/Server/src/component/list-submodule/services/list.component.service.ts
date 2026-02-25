import { Inject, Injectable } from '@nestjs/common';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ListComponentInterface } from 'src/common/interface/list.component.interface';

@Injectable()
export class ListComponentService {
  constructor(
    @Inject(RepositoryEnums.LIST_COMPONENTS)
    private readonly listComponentRepository: ListComponentInterface<any>,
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
    return this.listComponentRepository.findWithSearchStringByColumn(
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
