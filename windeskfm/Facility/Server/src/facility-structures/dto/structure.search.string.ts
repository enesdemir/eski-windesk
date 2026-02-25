import { ApiProperty } from '@nestjs/swagger';
import { PaginationParams } from 'src/common/dto/pagination.query';

export class StructureSearchString {
  @ApiProperty()
  neo4jQuery: PaginationParams;
}
