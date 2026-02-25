import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { BlockInterface } from 'src/common/interface/block.interface';
import { CreateBlockHeadersDto } from '../dto/create.block.header.dto';
import { CreateBlockMaterialDto } from '../dto/create.block.material.dto';
import { DeleteBlockRequestDto } from '../dto/delete.block.request.dto';

@Injectable()
export class BlockService {
  constructor(
    @Inject(RepositoryEnums.BLOCK)
    private readonly blockRepository: BlockInterface,
  ) {}


  async createBlockRequest(headerId: string, header) {
    return await this.blockRepository.createBlockRequest(headerId, header);
  }


  async deleteBlockRequest(headerId: string,deleteSatRequestDto:DeleteBlockRequestDto, header){
    return await this.blockRepository.deleteBlockRequest(headerId,deleteSatRequestDto, header);
  }

  async create(createHeaderDto: CreateBlockHeadersDto, header) {
    return await this.blockRepository.createHeader(createHeaderDto, header);
  }

  async findHeadersNodesByRealm(header, neo4jQuery) {
    return await this.blockRepository.findHeadersNodesByRealm(header, neo4jQuery);
  }

  async createMaterialForHeaders(headerId: string, createMaterialDto: CreateBlockMaterialDto, header) {
    return await this.blockRepository.createMaterialForHeaders(headerId, createMaterialDto, header);
  }

  async materialProcess(headerId: string, createMaterialDto: CreateBlockMaterialDto, header) {
    return await this.blockRepository.materialProcess(headerId, createMaterialDto, header);
  }

  async findMaterialsNodesByHeadersId(headerId, neo4jQuery, header) {
    return await this.blockRepository.findMaterialsNodesByHeadersId(headerId, header, neo4jQuery);
  }

  async removeHeader(headerId, header) {
    return await this.blockRepository.removeHeader(headerId, header);
  }

  async updateHeader(headerId, updateAssetDto, header) {
    return await this.blockRepository.updateHeader(headerId, updateAssetDto, header);
  }
}
