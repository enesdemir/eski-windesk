import { Inject, Injectable } from '@nestjs/common';
// import { CreateTaskTypeDto } from '../dto/create-task-type.dto';
// import { UpdateTaskTypeDto } from '../dto/update-task-type.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { TaskTypeInterface } from 'src/common/interface/task.type.interface';
import { CreateTaskTypeDto } from '../dto/create-task-type.dto';
import { UpdateTaskTypeDto } from '../dto/update-task-type.dto';
import { TaskTypeRepository } from '../repositories/task-type.repository';
import { TaskTypeChildsFieldInput } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { UpdateTaskTypePropertiesInput } from 'src/graphql/gql-types';

@Injectable()
export class TaskTypeService {
  constructor(
    @Inject(RepositoryEnums.TASK_TYPE)
    private readonly taskTypeRepository: TaskTypeRepository,
  ) {}

  findAll(header) {
    return this.taskTypeRepository.findAll(header);
  }

  findATaskTypeModelll(header) {
    return this.taskTypeRepository.findAll(header);
  }

  create(createTaskTypeDto: CreateTaskTypeDto, headers) {
    return this.taskTypeRepository.create(createTaskTypeDto, headers);
  }

  async update(updateTaskTypeProperties: UpdateTaskTypePropertiesInput) {
    try {
      const { id } = updateTaskTypeProperties;
      //Get existing task type and type properties
      const taskTypeToBeEdited = await this.taskTypeRepository.taskTypeModel.find({
        selectionSet: `
      {
        code
        language
        childs{
          variableName
        }
      }
      `,
        where: {
          id: +id,
          isDeleted: false,
          isCanceled: false,
        },
      });

      const taskTypeByLanguageNodes = await this.taskTypeRepository.taskTypeModel.find({
        selectionSet: `
      {
        code
        id
        language
        childs{
          variableName
        }
      }
      `,
        where: {
          code: taskTypeToBeEdited[0].code,
          isDeleted: false,
          isCanceled: false,
        },
      });
      await Promise.all(
        taskTypeByLanguageNodes.map(async (taskTypeNode) => {
          const existingTaskTypeProperties = await this.taskTypeRepository.taskTypePropertyModel.find({
            selectionSet: `
                  {
                    variableName
                    parent {
                      name
                    }
                  }
          `,
            where: {
              language: taskTypeNode.language,
              isDeleted: false,
              parentConnection_ALL: {
                node: {
                  id: taskTypeNode.id,
                  isDeleted: false,
                  code: taskTypeNode.code,
                  language: taskTypeNode.language,
                }                
              },
            },
          });

          //Compare existing with updated task type properties
          //Make an array out of deleted properties
          const propertiesToDelete = existingTaskTypeProperties.filter(
            (value) => !updateTaskTypeProperties.properties.includes(value.variableName),
          );
          //Make an array out of added properties
          const propertiesToAdd = updateTaskTypeProperties.properties.filter(
            (value) => !existingTaskTypeProperties.some((val) => val.variableName === value),
          );
          const propertiesToUpdate = updateTaskTypeProperties.properties.filter((value) =>taskTypeByLanguageNodes[0].childs.some((val) => val.variableName === value));

          //Get added properties from base task type
          const baseProperties = await this.taskTypeRepository.taskTypePropertyModel.find({
            where: {
              isDeleted: false,
              isCanceled: false,
              variableName_IN: propertiesToAdd,
              language: taskTypeNode.language,
              parent_ALL: {
                code: 'Base001',
              },
            },
          });
          //Add new properties to existing task type
          const addedProperties = await this.taskTypeRepository.taskTypePropertyModel.create({
            input: baseProperties.map((baseProperty) => ({
              ...baseProperty,
              parent: {
                connect: [
                  {
                    where: {
                      node: {
                        id: +id,
                        isDeleted: false,
                        isCanceled: false,
                      },
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                ],
              },
            })),
          });

          const updatedProperties = await this.taskTypeRepository.taskTypePropertyModel.update({
            where: {
              variableName_IN: propertiesToUpdate,
              isDeleted: true,
              language: taskTypeNode.language,
              parentConnection_ALL: {
                node: {
                  id: taskTypeNode.id,
                  isDeleted: false,
                  code: taskTypeNode.code,
                  language: taskTypeNode.language,
                }                
              },
            },
            update: {
              isDeleted: false,
            },
          })

          //Delete deleted properties from existing task type;
          const deletedProperties = await this.taskTypeRepository.taskTypePropertyModel.update({
            where: {
              variableName_IN: propertiesToDelete.map((value) => value.variableName),
              isDeleted: false,
              isCanceled: false,
            },
            update: {
              isDeleted: true,
            },
          });
        }),
      );

      return await this.taskTypeRepository.taskTypeModel.find({
        selectionSet: `
      {
        name
        code
        language
        childs{
          variableName
        }
      }
      `,
        where: {
          id: +id,
        },
      });
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  remove(id) {
    return this.taskTypeRepository.remove(id);
  }

  findAllTaskTypeProperties(header) {
    return this.taskTypeRepository.findAllTaskTypeProperties(header);
  }

  addDecisionModelToTaskType(typeId, decisionModelId, headers) {
    return this.taskTypeRepository.addDecisionModelToTaskType(typeId, decisionModelId, headers);
  }
}
