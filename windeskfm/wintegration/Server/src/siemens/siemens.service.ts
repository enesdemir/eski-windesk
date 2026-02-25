import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SiemensInterface, YYSInterface } from 'src/common/interface/sap.interface ';
import {
  AlertClearDto,
  AlertStatusDto,
  ComponentSuppressionDto,
  CreateSiemensFaultTaskDto,
  WoIdDto,
  WoUpdateStatusDto,
} from './dto/create.siemens.dto';
import { OtelMethodCounter, Span } from 'nestjs-otel';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { InvalidRequest } from 'src/common/bad.request.exception';

@Injectable()
export class SiemensService {
  constructor(
    @Inject(RepositoryEnums.SIEMENS)
    private readonly siemensRepository: SiemensInterface,
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
  ) {}

  @Span('Siemens - createFaultTask')
  @OtelMethodCounter()
  async createFaultTask(createFaultDto: CreateSiemensFaultTaskDto, header) {

    const result = await this.siemensRepository.createFaultTask(createFaultDto, header);
    const {createdTask, faultTaskPayload} = result;
 
    
     if (createdTask?.length > 0) {

     const payload =    createdTask[0];
     
     payload["header"] = faultTaskPayload.header;
     payload["createSiemensDto"] = faultTaskPayload?.["createSiemensDto"];
     payload["trId"] = faultTaskPayload.trId;
     payload["siemensFaultNode"] = faultTaskPayload.siemensFaultNode;
     payload["siemnsRootNode"] = faultTaskPayload.siemnsRootNode;

     await this.completeCreateSiemensNodes(payload);

     return { woId: payload.id, woStatus: 'Open' };

   }
 }

  @Span('Siemens - alertClear')
  @OtelMethodCounter()
  async alertClear(alertClearDto: AlertClearDto, header) {
    return await this.siemensRepository.alertClear(alertClearDto, header);
  }
  @Span('Siemens - componentSuppression')
  @OtelMethodCounter()
  async componentSuppression(componentSuppressionDto: ComponentSuppressionDto, header) {
    return await this.siemensRepository.componentSuppression(componentSuppressionDto, header);
  }
  @Span('Siemens - woStatusUpdate')
  @OtelMethodCounter()
  async woStatusUpdate(alertClearDto: WoUpdateStatusDto, header) {
    return await this.siemensRepository.woUpdateStatus(alertClearDto, header);
  }

  @Span('Siemens - checkAlarmStatus')
  @OtelMethodCounter()
  async checkAlarmStatus(alertStatusDto: AlertStatusDto, header) {
    return await this.siemensRepository.checkAlarmStatus(alertStatusDto, header);
  }

  @Span('Siemens - getFaultTask')
  @OtelMethodCounter()
  async getFaultTask(id, header) {
    return await this.siemensRepository.getFaultTask(id, header);
  }

  @Span('Siemens - syncComponents')
  @OtelMethodCounter()
  async syncComponents(header) {
    return await this.siemensRepository.syncComponents(header);
  }

  @Span('YYS - complete create siemens nodes')
  @OtelMethodCounter()
  async completeCreateSiemensNodes(payload) {
    try {
      const { header, siemensFaultNode, siemnsRootNode, trId } = payload;
      const { authorization } = payload.header;

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        siemnsRootNode[0]['_fields'][0].identity.low,
        siemnsRootNode[0]['_fields'][0].labels,
        { isDeleted: false },
        siemensFaultNode.identity.low,
        siemensFaultNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId },
        RelationDirection.RIGHT,
      );

      const virtualNodeProps = new VirtualNode();

      virtualNodeProps['url'] = 'wintegration_task_url';
      virtualNodeProps['urlType'] = 'GET';
      virtualNodeProps['referenceId'] = payload.id.toString();
      virtualNodeProps['referenceLabel'] = payload.labels;
      virtualNodeProps['type'] = 'task';
      virtualNodeProps['virtualPropertyField'] = 'name';
      virtualNodeProps['name'] = payload?.name;
      virtualNodeProps['trId'] = trId;

      const createdVirtualNode = await this.neo4jService.createNode(virtualNodeProps, [
        Neo4jLabelEnum.SIEMENS,
        Neo4jLabelEnum.TASK,
        Neo4jLabelEnum.FAULT,
        Neo4jLabelEnum.VIRTUAL,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        siemensFaultNode.identity.low,
        siemensFaultNode.labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        'CREATER_OF',
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        siemensFaultNode.identity.low,
        siemensFaultNode.labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      return { woId: payload.id, woStatus: 'Open' };
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException(
              { message: 'bu alan üzerinde artık işlem yapılamaz', code: 400 },
              HttpStatus.BAD_REQUEST,
            );
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
