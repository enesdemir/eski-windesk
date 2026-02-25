import { CreateBlockHeadersDto } from 'src/sat/dto/create.block.header.dto';
import { CreateBlockMaterialDto } from 'src/sat/dto/create.block.material.dto';
import { DeleteBlockRequestDto } from 'src/sat/dto/delete.block.request.dto';

export interface BlockInterface {
  createBlockRequest(headerId: string, header);
  deleteBlockRequest(headerId: string,deleteSatRequestDto:DeleteBlockRequestDto, header);
  createHeader(createHeaderDto: CreateBlockHeadersDto, header);
  createMaterialForHeaders(headerId: string, createMaterialDto: CreateBlockMaterialDto, header);
  materialProcess(headerId: string, createMaterialDto: CreateBlockMaterialDto, header);
  findHeadersNodesByRealm(header, neo4jQuery);
  findMaterialsNodesByHeadersId(headerId: string, header, neo4jQuery);
  removeHeader(headerId, header);
  updateHeader(headerId, updateAssetDto, header);
}