import { CreateReturnHeadersDto } from 'src/sat/dto/create.return.header.dto';
import { CreateReturnMaterialDto } from 'src/sat/dto/create.return.material.dto';
import { GetStoredInNodesDto } from 'src/sat/dto/get.virtual.nodes.dto';
import { PaginationParams } from '../commonDto/pagination.dto';

export interface ReturnInterface {
  createHeader(createHeaderDto: CreateReturnHeadersDto, header);
  findMaterialsNodesByHeadersId(headerId, header)
  findHeadersNodesByRealm(header);
  materialProcess(headerId: string, createMaterialDto: CreateReturnMaterialDto, header);
  returnRequest(headerId: string, header);
  removeHeader(headerId, header);
  updateHeader(headerId, updateAssetDto, header);
  getStoredInNodesFromWareHouse(data:GetStoredInNodesDto,neo4jQuery: PaginationParams,header);
}