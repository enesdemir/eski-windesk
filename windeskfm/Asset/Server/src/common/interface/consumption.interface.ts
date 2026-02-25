import { CreateConsumptionHeadersDto } from 'src/sat/dto/create.consumption.header.dto';
import { CreateConsumptionMaterialDto } from 'src/sat/dto/create.consumption.material.dto';
import { GetStoredInNodesDto } from 'src/sat/dto/get.virtual.nodes.dto';
import { PaginationParams } from '../commonDto/pagination.dto';

export interface ConsumptionInterface {
  createHeader(createHeaderDto: CreateConsumptionHeadersDto, header);
  findMaterialsNodesByHeadersId(headerId, header)
  findHeadersNodesByRealm(header);
  materialProcess(headerId: string, createMaterialDto: CreateConsumptionMaterialDto, header);
  consumption(headerId: string, header);
  removeHeader(headerId, header);
  updateHeader(headerId, updateAssetDto, header);
  getStoredInNodesFromWareHouse(data:GetStoredInNodesDto,neo4jQuery: PaginationParams,header);
}