import { CreateHeadersDto } from 'src/sat/dto/create.header.dto';
import { CreateOrderMaterialDto } from 'src/sat/dto/create.order.material.dto';
import { DeleteSatRequestDto } from 'src/sat/dto/delete.sat.request.dto';
import { SatResponseDto } from 'src/sat/dto/sat.response.dto';
import { UpdateSatRequestDto } from 'src/sat/dto/update.sat.request.dto';

export interface SatInterface {
  createHeader(createHeaderDto: CreateHeadersDto, header);
  createMaterialForHeaders(headerId: string, createMaterialDto: CreateOrderMaterialDto, header);
  findHeadersNodesByRealm(header, neo4jQuery);
  findMaterialsNodesByHeadersId(headerId: string, header, neo4jQuery);
  createSatRequest(headerId, header);
  deleteSatRequest(headerId: string,deleteSatRequestDto:DeleteSatRequestDto, header);
  updateSatRequest(updateSatRequestDto: UpdateSatRequestDto, header: any)
  orderResponse(satResponseDto: SatResponseDto, header);
  removeMaterial(headerId, materialId, header);
  removeHeader(headerId, header);
  updateHeader(headerId, updateAssetDto, header);
}