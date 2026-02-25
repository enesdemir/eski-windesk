import { Inject, Injectable } from '@nestjs/common';
import { FormModelClass } from '../model/form.model';
import {
  CreateFormResponseDto,
  UpdateFormResponseDto,
} from '../dtos/formResponse.dto';
import { plainToClass } from 'class-transformer';
import { FormResponseObject } from '../entities/form-response.entity';

@Injectable()
export class FormResponseRepository extends FormModelClass {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: any,
  ) {
    super(ogmService);
  }

  async createFormResponse(
    createFormResponseDto: CreateFormResponseDto,
  ): Promise<any> {
    try {
      const formResponseEntity = plainToClass(FormResponseObject, {
        responseJson: createFormResponseDto.responseJson,
        isDraft: createFormResponseDto.isDraft ?? true,
      });
      console.log('formResponseEntity', formResponseEntity);
      const formResponse = await this.FormResponseModel.create({
        input: [
          {
            ...formResponseEntity,
            formResponseMain: {
              connect: {
                where: {
                  node: {
                    realm: createFormResponseDto.realm,
                  },
                },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            },
            formRevision: {
              connect: {
                where: {
                  node: {
                    id: createFormResponseDto.revisionId,
                  },
                },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            },
          },
        ],
      });

      return formResponse.formResponses[0];
    } catch (error) {
      throw error;
    }
  }

  async updateFormResponse(
    updateFormResponseDto: UpdateFormResponseDto,
  ): Promise<any> {
    try {
      const formResponse = await this.FormResponseModel.update({
        where: {
          id: updateFormResponseDto.formResponseId,
        },
        update: {
          responseJson: updateFormResponseDto.responseJson,
        },
      });

      return formResponse.formResponses[0];
    } catch (error) {
      throw error;
    }
  }

  async deleteFormResponse(formResponseId: number): Promise<any> {
    try {
      const formResponseData = await this.FormResponseModel.find({
        where: {
          id: formResponseId,
        },
      });

      let formResponse = formResponseData[0];

      if (!formResponse) {
        throw new Error('Form response not found');
      }

      if (formResponse.isDraft) {
        const formReponseDeleteData = await this.FormResponseModel.delete({
          where: {
            id: formResponseId,
          },
        });
        formResponse = formReponseDeleteData.nodesDeleted[0];
      } else {
        const formResponseUpdateData = await this.FormResponseModel.update({
          where: {
            id: formResponseId,
          },
          update: {
            isDeleted: true,
          },
        });
        formResponse = formResponseUpdateData.formResponses[0];
      }

      return formResponse;
    } catch (error) {
      throw error;
    }
  }

  async submitFormResponse(formResponseId: number): Promise<any> {
    try {
      const formResponse = await this.FormResponseModel.update({
        where: {
          id: formResponseId,
        },
        update: {
          isDraft: false,
        },
      });

      return formResponse.formResponses[0];
    } catch (error) {
      throw error;
    }
  }
}
