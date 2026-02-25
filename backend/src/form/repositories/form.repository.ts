import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { FormModelClass } from '../model/form.model';
import {
  CreateFormInput,
  UpdateFormInput,
  ValidateFormInput,
} from '../../gql-types';
import { SortDirection } from '../../type-definition.ogm.GENERIC';
import { FormObject } from '../entities/form.entity';
import gql from 'graphql-tag';
import { plainToClass } from 'class-transformer';

@Injectable()
export class FormRepository extends FormModelClass {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: any,
  ) {
    super(ogmService);
  }

  async createForm(
    createFormInput: CreateFormInput,
    headers: any,
  ): Promise<any> {
    try {
      const formEntity = plainToClass(FormObject, {
        name: createFormInput.name,
        description: createFormInput.description,
      });
      const formRevisionEntity = plainToClass(FormObject, {
        name: createFormInput.name + '_revision_0',
      });
      const formNode = await this.FormModel.create({
        input: [
          {
            ...formEntity,
            formType: {
              connect: {
                where: {
                  node: {
                    id: createFormInput.formTypeId,
                  },
                },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            },

            formRevisions: {
              create: [
                {
                  node: {
                    ...formRevisionEntity,
                    formJson: createFormInput.formJson,
                    revisionNumber: 0,
                  },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                },
              ],
            },
          },
        ],
      });

      return formNode.forms[0];
    } catch (error) {
      throw error;
    }
  }

  async updateForm(updateFormInput: UpdateFormInput, headers): Promise<any> {
    try {
      const formNode = await this.FormModel.find({
        selectionSet: gql`
        {
          name
          formRevisions(options: {
            sort: [
              {
                revisionNumber: ${SortDirection.Desc}
              }
            ],
            limit: 1
          }) {
            name
            formJson
            revisionNumber
          }
        }`,
        where: {
          id: updateFormInput.id,
        },
      });

      const newRevisionNumber = formNode[0].formRevisions[0].revisionNumber + 1;
      const formName = formNode[0].name;

      const formRevisionEntity = plainToClass(FormObject, {
        name: formName + '_revision_' + newRevisionNumber,
      });
      const updatedFormNode = await this.FormModel.update({
        where: {
          id: updateFormInput.id,
        },
        update: {
          formRevisions: [
            {
              create: [
                {
                  node: {
                    ...formRevisionEntity,
                    formJson: updateFormInput.formJson,
                    revisionNumber: newRevisionNumber,
                  },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                },
              ],
            },
          ],
        },
      });

      return updatedFormNode.forms[0];
    } catch (error) {
      throw error;
    }
  }

  async findformTypeNodeByFormTypeId(formTypeId: number) {
    try {
      const formTypeNode = await this.FormModel.find({
        selectionSet: gql`
          {
            name
            formType {
              id
              name
              elements
            }
          }
        `,
        where: {
          formType: {
            id: formTypeId,
          },
        },
      });

      return formTypeNode;
    } catch (error) {
      throw error;
    }
  }

  async findformTypeNodeByFormId(formId: number) {
    try {
      const formTypeNode = await this.FormModel.find({
        selectionSet: gql`
          {
            name
            formType {
              id
              name
              elements
            }
          }
        `,
        where: {
          id: formId,
        },
      });

      return formTypeNode;
    } catch (error) {
      throw error;
    }
  }

  async validateForm(
    formData: ValidateFormInput,
    actionStatus: 'create' | 'update',
  ) {
    try {
      const formTypeId = formData?.formTypeId;
      const formId = formData?.formId;

      const formTypeNode =
        actionStatus === 'create'
          ? await this.findformTypeNodeByFormTypeId(formTypeId)
          : await this.findformTypeNodeByFormId(formId);

      const formElements = JSON.parse(formData?.formJson)?.pages?.[0]?.elements;
      const formTypeElements = JSON.parse(
        formTypeNode?.[0]?.formType?.elements,
      );

      //compare formElements with formTypeNode.elements
      //if formElements has an element that is not in formTypeNode.elements, throw error
      //if formElements has an element that is in formTypeNode.elements but has different properties, throw error

      if (!Array.isArray(formTypeElements)) {
        throw new BadRequestException('formTypeElements should be an array');
      }
      if (!Array.isArray(formElements)) {
        throw new BadRequestException('formElements should be an array');
      }

      const missingElements = formTypeElements.map((element) => {
        const matchingElement = formElements.find(
          (formElement) =>
            formElement.type === element.type &&
            formElement?.isRequired === element?.isRequired &&
            formElement?.inputType === element?.inputType &&
            formElement?.name === element?.name,
        );

        if (!matchingElement || matchingElement === undefined) {
          throw new Error(
            `Missing form element: type "${element.type}" is not present in formElements`,
          );
        }
      });
      return missingElements;
    } catch (error) {
      throw error;
    }
  }
}
