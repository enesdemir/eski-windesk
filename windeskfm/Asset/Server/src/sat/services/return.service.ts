import { Inject, Injectable } from '@nestjs/common';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ReturnInterface } from 'src/common/interface/return.interface';
import { CreateReturnHeadersDto } from '../dto/create.return.header.dto';
import { CreateReturnMaterialDto } from '../dto/create.return.material.dto';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';

@Injectable()
export class ReturnService {
  constructor(
    @Inject(RepositoryEnums.CONSUMPTION)
    private readonly returnRepository: ReturnInterface,
  ) {}


  async create(createHeaderDto: CreateReturnHeadersDto, header) {
    return await this.returnRepository.createHeader(createHeaderDto, header);
  }

  async findHeadersNodesByRealm(header) {
    return await this.returnRepository.findHeadersNodesByRealm(header);
  }

  async removeHeader(headerId, header) {
    return await this.returnRepository.removeHeader(headerId, header);
  }

  async updateHeader(headerId, updateAssetDto, header) {
    return await this.returnRepository.updateHeader(headerId, updateAssetDto, header);
  }

  async materialProcess(headerId: string, createMaterialDto: CreateReturnMaterialDto, header) {
    return await this.returnRepository.materialProcess(headerId, createMaterialDto, header);
  }
  
  async returnRequest(headerId: string, header) {
    return await this.returnRepository.returnRequest(headerId, header);
  }

  async findMaterialsNodesByHeadersId(headerId, header) {
    return await this.returnRepository.findMaterialsNodesByHeadersId(headerId, header);
  }

  async getStoredInNodesFromWareHouse(data: GetStoredInNodesDto, neo4jQuery: PaginationParams, header) {
    return await this.returnRepository.getStoredInNodesFromWareHouse(data, neo4jQuery, header);
  }
}
