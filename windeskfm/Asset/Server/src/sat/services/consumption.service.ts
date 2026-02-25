import { Inject, Injectable } from '@nestjs/common';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ConsumptionInterface } from 'src/common/interface/consumption.interface';
import { CreateConsumptionHeadersDto } from '../dto/create.consumption.header.dto';
import { CreateConsumptionMaterialDto } from '../dto/create.consumption.material.dto';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';

@Injectable()
export class ConsumptionService {
  constructor(
    @Inject(RepositoryEnums.CONSUMPTION)
    private readonly consumptionRepository: ConsumptionInterface,
  ) {}

  async create(createHeaderDto: CreateConsumptionHeadersDto, header) {
    return await this.consumptionRepository.createHeader(createHeaderDto, header);
  }

  async findHeadersNodesByRealm(header) {
    return await this.consumptionRepository.findHeadersNodesByRealm(header);
  }

  async removeHeader(headerId, header) {
    return await this.consumptionRepository.removeHeader(headerId, header);
  }

  async updateHeader(headerId, updateAssetDto, header) {
    return await this.consumptionRepository.updateHeader(headerId, updateAssetDto, header);
  }

  async materialProcess(headerId: string, createMaterialDto: CreateConsumptionMaterialDto, header) {
    return await this.consumptionRepository.materialProcess(headerId, createMaterialDto, header);
  }
  
  async consumption(headerId: string, header) {
    return await this.consumptionRepository.consumption(headerId, header);
  }

  async findMaterialsNodesByHeadersId(headerId, header) {
    return await this.consumptionRepository.findMaterialsNodesByHeadersId(headerId, header);
  }

  async getStoredInNodesFromWareHouse(data: GetStoredInNodesDto, neo4jQuery: PaginationParams, header) {
    return await this.consumptionRepository.getStoredInNodesFromWareHouse(data, neo4jQuery, header);
  }
}
