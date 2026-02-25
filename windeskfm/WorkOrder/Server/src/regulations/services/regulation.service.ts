import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import {
  CheckItem,
  CreateCheckItemInput,
  CreateCheckItemValueInput,
  CreateRegulationInput,
  Regulation,
  UpdateCheckItemInput,
  UpdateRegulationInput,
} from 'src/graphql/gql-types';
import { CheckItemsInterface } from 'src/common/interface/checkitems.interface';

import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { ALREADY_EXIST, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {  RegulationEntity } from '../entities/regulation.entity';
import { RelationName } from 'src/common/const/relation.name.enum';
import { assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';

@Injectable()
export class RegulationService {
  constructor(
    @Inject(RepositoryEnums.REGULATİONS)
    private readonly regulationRepository: CheckItemsInterface<Regulation>,
    private readonly baseRepository: BaseRepository,
  ) {}


  async createRegulation(createRegulationDto: CreateRegulationInput, header) {
    try {
      const { realm } = header;
     
      
      const { checkListId, labels, regulations } = createRegulationDto;

      const nodes = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
        sourceNode: { sourceId: +checkListId, sourceLabels: labels, sourceProps: { isDeleted:false, isCanceled:false } },
        targetNode: { targetLabels: [Neo4jLabelEnum.CHECKLISTS], targetProps: { isDeleted:false, isCanceled:false, realm } },
        relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted:false, isCanceled:false } },
      });

      const regulationsNode=await this.baseRepository.getNode({node:{labels:[Neo4jLabelEnum.REGULATIONS],props:{isDeleted:false, isCanceled:false,realm}}})

      console.log(regulationsNode);


      const childrenCount = await this.baseRepository.getRelatedNodes({
        sourceNode: { sourceId: +checkListId, sourceLabels: labels, sourceProps: { isDeleted:false, isCanceled:false } },
        targetNode: { targetLabels: [Neo4jLabelEnum.REGULATION], targetProps: { isDeleted:false, isCanceled:false } },
        relation: { relationName: RelationName.HAS, relationProperties: { isDeleted:false, isCanceled:false } },
      });
      console.log(childrenCount.length);

      if (childrenCount.length > 0) {
        ALREADY_EXIST();
      }

      for (let index = 0; index < regulations.length; index++) {
        const regulationEntity = new RegulationEntity();
        const regulationFinalObject = assignDtoPropToEntity(regulationEntity, regulations[index]);
        const regulationNode = await this.baseRepository.createNode({
          labels: [Neo4jLabelEnum.REGULATION],
          properties: regulationFinalObject,
        });

        await this.baseRepository.addRelationV2({
          sourceNode: { sourceId: +checkListId, sourceLabels: labels, sourceProps: { isDeleted:false, isCanceled:false } },
          targetNode: {
            targetId: regulationNode.identity.low,
            targetLabels: regulationNode.labels,
            targetProps: { isDeleted:false, isCanceled:false },
          },
          relation: { relationName: RelationName.HAS, relationProperties: { isDeleted:false, isCanceled:false } },
        });

        await this.baseRepository.addRelationV2({
          sourceNode: { sourceId: regulationsNode[0].get('n').identity.low, sourceLabels: regulationsNode[0].get('n').labels, sourceProps: { isDeleted:false, isCanceled:false } },
          targetNode: {
            targetId: regulationNode.identity.low,
            targetLabels: regulationNode.labels,
            targetProps: { isDeleted:false, isCanceled:false },
          },
          relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted:false, isCanceled:false } },
        });
        if (index === 1) {
          break;
        }
      }
      return nodes.get('children');
    } catch (error) {
      throw new Error(error);
    }
  }


  async updateRegulation(updateRegulationDto: UpdateRegulationInput, header) {
    try {
      const {id,payload}=updateRegulationDto
      const {realm}=header
      const nodes = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
        sourceNode: { sourceId: +id, sourceLabels: [Neo4jLabelEnum.REGULATION], sourceProps: { isDeleted:false, isCanceled:false } },
        targetNode: { targetLabels: [Neo4jLabelEnum.REGULATIONS], targetProps: { isDeleted:false, isCanceled:false, realm } },
        relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted:false, isCanceled:false } },
      });



      return await this.regulationRepository.update(id, payload, header);
    } catch (error) {
      
    }
   
  }


  async deleteRegulation(id, header) {
    try {
      const {realm}=header
   
    const nodes = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
      sourceNode: { sourceId: +id, sourceLabels: [Neo4jLabelEnum.REGULATION], sourceProps: { isDeleted:false, isCanceled:false } },
      targetNode: { targetLabels: [Neo4jLabelEnum.REGULATIONS], targetProps: { isDeleted:false, isCanceled:false, realm } },
      relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted:false, isCanceled:false } },
    });
    return await this.regulationRepository.delete(id, header);
  } catch (error) {
      throw new Error(error);
      
  }
  }


  async getRegulation(id, header) {
    return await this.regulationRepository.find(id, header);
  }

}
