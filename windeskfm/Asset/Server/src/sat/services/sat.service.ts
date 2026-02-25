import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SatInterface } from 'src/common/interface/sat.interface ';
import { CreateHeadersDto } from '../dto/create.header.dto';
import { SatResponseDto } from '../dto/sat.response.dto';
import { CreateOrderMaterialDto } from '../dto/create.order.material.dto';
import { DeleteSatRequestDto } from '../dto/delete.sat.request.dto';
import { UpdateSatRequestDto } from '../dto/update.sat.request.dto';

@Injectable()
export class SatService {
  constructor(
    @Inject(RepositoryEnums.SAT)
    private readonly satRepository: SatInterface,
  ) {}

  async createSatRequest(headerId, header) {
    return await this.satRepository.createSatRequest(headerId, header);
  }

  async deleteSatRequest(headerId: string,deleteSatRequestDto:DeleteSatRequestDto, header) {
    return await this.satRepository.deleteSatRequest(headerId,deleteSatRequestDto, header);
  }

  async updateSatRequest(updateSatRequestDto:UpdateSatRequestDto, header) {
    return await this.satRepository.updateSatRequest(updateSatRequestDto,header);
  }

  async orderResponse(satResponseDto: SatResponseDto, header) {
    return await this.satRepository.orderResponse(satResponseDto, header);
  }

  async create(createHeaderDto: CreateHeadersDto, header) {
    return await this.satRepository.createHeader(createHeaderDto, header);
  }

  async findHeadersNodesByRealm(header, neo4jQuery) {
    return await this.satRepository.findHeadersNodesByRealm(header, neo4jQuery);
  }

  async createMaterialForHeaders(headerId: string, createMaterialDto: CreateOrderMaterialDto, header) {
    return await this.satRepository.createMaterialForHeaders(headerId, createMaterialDto, header);
  }

  async findMaterialsNodesByHeadersId(headerId, neo4jQuery, header) {
    return await this.satRepository.findMaterialsNodesByHeadersId(headerId, header, neo4jQuery);
  }

  async removeMaterial(headerId, materialId, header) {
    return await this.satRepository.removeMaterial(headerId, materialId, header);
  }

  async removeHeader(headerId, header) {
    return await this.satRepository.removeHeader(headerId, header);
  }

  async updateHeader(headerId, updateAssetDto, header) {
    return await this.satRepository.updateHeader(headerId, updateAssetDto, header);
  }
}
