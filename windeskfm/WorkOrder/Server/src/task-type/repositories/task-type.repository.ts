import { Inject, Injectable } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { TaskTypeInterface } from 'src/common/interface/task.type.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { v4 as uuidv4 } from 'uuid';
import { RelationName } from 'src/common/const/relation.name.enum';
import { CreateTaskTypeDto } from '../dto/create-task-type.dto';
import { UpdateTaskTypeDto } from '../dto/update-task-type.dto';
import { identity } from 'rxjs';
import { OgmService } from 'src/ogm/ogm.service';
import { TaskTypeModelClass } from '../model/task-type.model';
import { TaskType } from '../entities/task-type.entity';

function generateUuid() {
  return uuidv4();
}
/**
 * Task Type Repository
 */

@Injectable()
export class TaskTypeRepository extends TaskTypeModelClass implements TaskTypeInterface {
  protected readonly modulePath: 'task-type';
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,

    private readonly neo4jService: Neo4jService,
  ) {
    super(ogmService);
  }

  // get findTaskType() {
  //   return this.taskTypeModel.find;
  // }

  // get createTaskTypeProperty() {
  //   return this.taskTypeModel.create;
  // }

  // get deleteTaskTypeProperty() {
  //   return this.taskTypeModel.update;
  // }

  // get findTaskTypeProperty() {
  //   return this.taskTypePropertyModel.find;
  // }
  // async findOneById(id: number) {
  //   const node = await this.taskTypeModel.find({
  //     where: {
  //       id,
  //       isDeleted: false,
  //       isCanceled: false,
  //     },
  //   });

  //   return node;
  // }

  // async findChildrenByLabelsAndFilters(labels, filters, childLabels, childFilters) {
  //   const node = await this.taskTypeModel.find({
  //     where: {
  //       isDeleted: false,
  //       isCanceled: false,
  //       ...filters,
  //     },
  //   });
  // }

  async create(createTaskTypeDto: CreateTaskTypeDto, headers) {
    try {
      const { realm, language } = headers;

      const { name, propertyIds } = createTaskTypeDto;

      const type = `${name}_type`;
      const code = `${type}_${generateUuid()}`;

      const labelByLanguage = `${Neo4jLabelEnum.TASK_TYPE}_${language}`;
      const childLabelByLanguage = `${Neo4jLabelEnum.TASK_TYPE}_${language}`;

      const root = await this.neo4jService.findByLabelAndFilters([labelByLanguage], { realm, language });

      const createdTaskType = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          canCopied: true,
          isRoot: true,
          language,
          realm,
          name,
          type,
          code,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.TASK_TYPE],
      );
      await this.neo4jService.addRelations(createdTaskType.identity.low, root[0].get('n').identity.low);

      const taskTypesByRealm = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TASK_TYPES],
        { isDeleted: false, isCanceled: false, realm },
        [childLabelByLanguage],
        { isDeleted: false, isCanceled: false, language },
        RelationName.PARENT_OF,
        {},
        '',
      );

      const baseType = await this.neo4jService.findChildrensByIdAndFilters(
        taskTypesByRealm[0].get('children').identity.low,
        [childLabelByLanguage],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language, type: 'Base' },
        RelationName.PARENT_OF,
        {},
        '',
      );

      let baseTypeProperties = await this.neo4jService.findChildrensByIdAndFilters(
        baseType[0].get('children').identity.low,
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language, type: 'Base' },
        [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
        { isDeleted: false, isCanceled: false, canDisplay: true, isActive: true },
        RelationName.PARENT_OF,
        {},
        '',
      );

      baseTypeProperties = baseTypeProperties
        .map((rec) => rec.get('children'))
        .map((node) => ({ ...node.properties, id: node.identity.low, labels: node.labels }))
        .filter((item1) => {
          const found = propertyIds.find((item2) => item2.id === item1.id);
          return found;
        });
      // .filter((prop) => propertyIds.includes(prop.id));

      const createdPropertiesIds = [];
      await Promise.all(
        baseTypeProperties.map(async ({ id, key, labels, trId, ...selectedProperties }) => {
          const createdProp = await this.neo4jService.createNode(
            {
              ...selectedProperties,
              key: generateUuid(),
            },
            [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
          );
          createdPropertiesIds.push(createdProp);
        }),
      );

      await Promise.all(
        createdPropertiesIds.map(async (prop) => {
          console.log(`rel`, prop);
          return await this.neo4jService.addRelations(prop.identity.low, createdTaskType.identity.low);
        }),
      );
    } catch (e) {
      console.log(e);
    }
  }

  async findAllTaskTypeProperties(headers) {
    const { realm, language } = headers;
    const childLabelByLanguage = `${Neo4jLabelEnum.TASK_TYPE}_${language}`;

    const taskTypesByRealm = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.TASK_TYPES],
      { isDeleted: false, isCanceled: false, realm },
      [childLabelByLanguage],
      { isDeleted: false, isCanceled: false, language },
      RelationName.PARENT_OF,
      {},
      '',
    );

    const baseType = await this.neo4jService.findChildrensByIdAndFilters(
      taskTypesByRealm[0].get('children').identity.low,
      [childLabelByLanguage],
      { isDeleted: false, isCanceled: false, realm },
      [Neo4jLabelEnum.TASK_TYPE],
      { isDeleted: false, isCanceled: false, language, type: 'Base' },
      RelationName.PARENT_OF,
      {},
      '',
    );

    const baseTypeProperties = await this.neo4jService.findChildrensByIdAndFilters(
      baseType[0].get('children').identity.low,
      [Neo4jLabelEnum.TASK_TYPE],
      { isDeleted: false, isCanceled: false, language, type: 'Base' },
      [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
      { isDeleted: false, isCanceled: false, canDisplay: true, isActive: true },
      RelationName.PARENT_OF,
      {},
      '',
    );

    return baseTypeProperties
      .map((rec) => rec.get('children'))
      .map((node) => ({ ...node.properties, id: node.identity.low, labels: node.labels }))
      .filter((prop) => ['relOut', 'relIn', 'prop'].includes(prop.type));
  }

  async remove(id: number) {
    try {
      return await this.neo4jService.delete(id);
    } catch (err) {
      throw err;
    }
  }

  async findAll(header) {
    try {
      const { realm, language } = header;
      const childLabelByLanguage = `${Neo4jLabelEnum.TASK_TYPE}_${language}`;

      const taskTypesByRealmAndLanguageRoot = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TASK_TYPES],
        { isDeleted: false, isCanceled: false, realm },
        [childLabelByLanguage],
        { isDeleted: false, isCanceled: false, language },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      const taskTypesByRealmAndLanguage = await this.neo4jService.findChildrensByIdAndFilters(
        taskTypesByRealmAndLanguageRoot[0].get('children').identity.low,
        [childLabelByLanguage],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.PARENT_OF,
        {},
        '',
      );

      // decorate response
      return taskTypesByRealmAndLanguage
        .map((rec) => rec.get('children'))
        .map(({ identity, labels, properties }) => ({
          ...properties,
          labels,
          id: identity.low,
        }));
    } catch (error) {
      throw error;
    }
  }

  async addDecisionModelToTaskType(typeId, decisionModelId, headers) {
    try {
      const type = this.neo4jService.findByIdAndFilters(typeId, [Neo4jLabelEnum.TASK_TYPE], {
        isDeleted: false,
        isCanceled: false,
      });
      if (!type) {
        throw new Error('Task Type not found');
      }

      const decisionModelsOfType = await this.neo4jService.findChildrensByIdAndFilters(
        typeId,
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.DECISION_MODEL_NOTATION],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_DECISION_MODEL,
        {},
        '',
      );

      if (decisionModelsOfType.length > 0) {
        throw new Error('Decision Model Notation already exists');
      }

      const decisionModel = await this.neo4jService.findByIdAndFilters(
        decisionModelId,
        [Neo4jLabelEnum.DECISION_MODEL_NOTATION],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );
      if (!decisionModel) {
        throw new Error('Decision Model Notation not found');
      }

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeId,
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false },
        decisionModelId,
        [Neo4jLabelEnum.DECISION_MODEL_NOTATION],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_DECISION_MODEL,
        { isDeleted: false, isCanceled: false },
      );
      return { success: true, message: 'Decision Model Notation added to Task Type successfully' };
    } catch (e) {
      console.log(e);
    }
  }
}
