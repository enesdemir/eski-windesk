import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CommonInterface } from 'src/common/interface/common.interface';

@Injectable()
export class CommonService {
  constructor(
    @Inject(RepositoryEnums.COMMON)
    private readonly commonRepository: CommonInterface,
  ) {}

  async deleteNodesWithTransactionId(transactionId:string) {
    return await this.commonRepository.deleteNodesWithTransactionId(transactionId);
  }
}
