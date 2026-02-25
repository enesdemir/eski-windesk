import { Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { OtelMethodCounter, Span } from 'nestjs-otel';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { cleanObject } from 'src/common/func/common.func';
import { CreateStructureDtoArr, StructureType, UpdateStructureDto } from './dtos/create.facilirt.structure.dto';

@Injectable()
export class facilityManagementService {
  constructor(private readonly kafkaService: NestKafkaService) {}

  @Span('FacilityManagement - importFacility')
  @OtelMethodCounter()
  async importFacility(data: CreateStructureDtoArr, header) {
    data['header'] = header;
    data.createStructureDtoArr.forEach(async (structure) => {
      structure['header'] = header;
      console.log('-------------- kafka fırlatmadan önce', JSON.stringify(structure));
      await this.kafkaService.producerSendMessage('importCreateFacility', JSON.stringify(structure));
    });

    return { code: 201, message: 'success' };
  }

  @Span('FacilityManagement - updateFacilityStructure')
  @OtelMethodCounter()
  async updateFacilityStructure(data: UpdateStructureDto, header) {
    data['header'] = header;

    // Conditionally prepare the data object based on the structure type
    const sendData =
      data.structureType === StructureType.Space
        ? data
        : cleanObject({
            name: data.name,
            description: data.description,
            structureType: data.structureType,
            code: data.code,
            header,
          });

    await this.kafkaService.producerSendMessage('updateFacilityStructure', JSON.stringify(sendData));

    return { code: 201, message: 'success' };
  }
}
