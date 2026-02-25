import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

import { HttpService } from '@nestjs/axios';

import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { WinformdataNodeInterface } from 'src/common/interface/winformdata.node.interface';
import { FacilityStructureNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { BaseFormdataObject } from 'src/common/baseobject/base.formdata.object';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import * as moment from 'moment';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { IdentifierLabelCodeDto } from 'src/common/commonDto/identifier.label.code.dto';

@Injectable()
export class WinformDataOperationRepository implements WinformdataNodeInterface<any> {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}

  async findOneNodeById(idLabel: IdentifierLabelCodeDto, header) {
    try {
      const { realm } = header;

      const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.ROOT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (realmRootNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else if (realmRootNode[0].get('parent').properties.realm != realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const node = realmRootNode[0].get('children');

      const formNode = await this.neo4jService.findChildrensByIdAndFilters(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.TYPE],
        { isDeleted: false, isCanceled: false, referenceId: idLabel.code },
        RelationName.FORM_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formNode.length == 0) {
        //throw new HttpException({ message: 'Form data not found' }, 400);
        return {};
      }

      const formDataNode = await this.neo4jService.findChildrensByIdAndFilters(
        +formNode[0].get('children').identity.low,
        formNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WINFORM_DATA],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formDataNode.length == 0) {
        //throw new HttpException({ message: 'Form data not found' }, 400);
        return {};
      }

      const formdata = {
        id: formDataNode[0].get('children').identity.low,
        labels: formDataNode[0].get('children').labels,
        properties: formDataNode[0].get('children').properties,
      };

      const response = { ...node, formData: formdata };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async create(winformData: Object, header) {
    try {
      const { realm } = header;
      //is there  node which will assigned type (form)
      const idLabel = winformData['idLabel'];
      delete winformData['idLabel'];

      const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.ROOT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (realmRootNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else if (realmRootNode[0].get('parent').properties.realm != realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const node = realmRootNode[0].get('children');
      // has node a form?
      const formNode = await this.neo4jService.findChildrensByIdAndFilters(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.TYPE],
        { isDeleted: false, isCanceled: false, referenceId: idLabel.code },
        RelationName.FORM_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formNode.length == 0) {
        throw new HttpException({ message: 'Node has not a form' }, 400);
      }

      const formDataNode = await this.neo4jService.findChildrensByIdAndFilters(
        formNode[0].get('children').identity.low,
        formNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WINFORM_DATA],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formDataNode.length > 0) {
        throw new HttpException({ message: 'Node already has form data' }, 400);
      }

      //  Burada gelen form objesinin özellikleri ile winform tarafındaki ilgili formun özelliklerinin aynı olduğu , değerlerinin
      //   kurallara uygunluğu vs kontrol edilebilir

      //create form data node
      let baseFormdataObject = new BaseFormdataObject();
      baseFormdataObject = assignDtoPropToEntity(baseFormdataObject, winformData);
      const createNode = await this.neo4jService.createNode(baseFormdataObject, [Neo4jLabelEnum.WINFORM_DATA]);
      //create HAS_FORM_DATA relation between winform virtual node and form data node.
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        createNode.identity.low,
        createNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        formNode[0].get('children').identity.low,
        formNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        createNode.identity.low,
        createNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const response = {
        id: createNode['identity'].low,
        labels: createNode['labels'],
        properties: createNode['properties'],
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async update(winformData: Object, header) {
    try {
      const { realm } = header;
      //is there  node which will assigned type (form)
      const idLabel = winformData['idLabel'];
      delete winformData['idLabel'];

      const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.ROOT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (realmRootNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else if (realmRootNode[0].get('parent').properties.realm != realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const node = realmRootNode[0].get('children');

      const formRelationNode = await this.neo4jService.findChildrensByIdAndFilters(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.TYPE],
        { isDeleted: false, isCanceled: false, referenceId: idLabel.code },
        RelationName.FORM_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formRelationNode.length == 0) {
        throw new HttpException({ message: 'Node has not a form' }, 400);
      }

      const formDataNode = await this.neo4jService.findChildrensByIdAndFilters(
        formRelationNode[0].get('children').identity.low,
        formRelationNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WINFORM_DATA],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formDataNode.length == 0) {
        throw new HttpException({ message: 'Node has not a form data' }, 400);
      }

      //  Burada gelen form objesinin özellikleri ile winform tarafındaki ilgili formun özelliklerinin aynı olduğu , değerlerinin
      //   kurallara uygunluğu vs kontrol edilebilir

      //update form data node
      formDataNode[0].get('children').properties = assignDtoPropToEntity(
        formDataNode[0].get('children').properties,
        winformData,
      );
      formDataNode[0].get('children').properties.updatedAt = moment().toISOString(true);

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        formDataNode[0].get('children').identity.low,
        formDataNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        formDataNode[0].get('children').properties,
      );

      const response = {
        id: updatedNode['identity'].low,
        labels: updatedNode['labels'],
        properties: updatedNode['properties'],
      };
      return response;
    } catch (error) {
      throw error;
    }
  }
  async delete(identifierLabelCodeDto: IdentifierLabelCodeDto, header) {
    try {
      const { realm } = header;
      const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +identifierLabelCodeDto.identifier,
        identifierLabelCodeDto.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.ROOT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (realmRootNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else if (realmRootNode[0].get('parent').properties.realm != realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const formRelationNode = await this.neo4jService.findChildrensByIdAndFilters(
        +identifierLabelCodeDto.identifier,
        identifierLabelCodeDto.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.TYPE],
        { isDeleted: false, isCanceled: false, referenceId: identifierLabelCodeDto.code },
        RelationName.FORM_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (formRelationNode.length == 0) {
        throw new HttpException({ message: 'Node has not a form' }, 400);
      }

      const formNode = await this.neo4jService.findChildrensByIdAndFilters(
        formRelationNode[0].get('children').identity.low,
        formRelationNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WINFORM_DATA],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FORM_DATA,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (formNode.length == 0) {
        throw new HttpException('Form data bulunamadı.', HttpStatus.NOT_FOUND);
      }

      const deletedNode = await this.neo4jService.updateByIdAndFilter(
        formNode[0].get('children').identity.low,
        [Neo4jLabelEnum.WINFORM_DATA],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: true, isCanceled: false },
      );

      return deletedNode;
    } catch (error) {}
  }
}
