import { forwardRef, HttpException, Inject, Injectable } from '@nestjs/common';
import { Neo4jService } from 'sgnm-neo4j/dist';
import { Neo4jLabelEnum } from '../../common/const/neo4j.label.enum';
import { v4 as uuidv4 } from 'uuid';
import { FormModelClass } from '../model/form.model';
import { CreateFormInput, UpdateFormInput } from '../../gql-types';
import { SortDirection } from '../../type-definition.ogm.GENERIC';
import { FormObject } from '../entities/form.entity';
import gql from 'graphql-tag';
import { plainToClass } from 'class-transformer';
import { generateUuid } from '../../common/utils/utility-functions';

export type FormType = {
  name: string;
  elements: any[]; //todo add a type for it
};
@Injectable()
export class FormMainRepository extends FormModelClass {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    @Inject('FORM_TYPES') private formTypes: FormType[], //MERVE
    // @Inject('FORM_TYPES') private formTypes: string[], // merve
    @Inject('OGM_SERVICE')
    protected readonly ogmService: any,
  ) {
    super(ogmService);
  }

  async checkRootConnection(label: string, realm: string): Promise<any> {
    const root = await this.neo4jService.findByLabelAndFilters(
      [label],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );
    if (root.length === 0) {
      throw new HttpException('Root not found', 400);
    }
    return root[0].get('n');
  }

  async checkExistingFormMain(realm: string): Promise<any> {
    const formMain = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.FORM_MAIN],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );
    return formMain.length > 0 ? formMain[0].get('n') : null;
  }

  async checkExistingFormTypeMain(realm: string): Promise<any> {
    const formTypeMain = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.FORM_TYPE_MAIN],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );
    return formTypeMain.length > 0 ? formTypeMain[0].get('n') : null;
  }

  async checkExistingFormResponseMain(realm: string): Promise<any> {
    const formResponseMain = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.FORM_RESPONSE_MAIN],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );
    return formResponseMain.length > 0 ? formResponseMain[0].get('n') : null;
  }
  async createNewFormMain(realm: string): Promise<any> {
    return this.neo4jService.createNode(
      {
        name: Neo4jLabelEnum.FORM_MAIN,
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        isActive: true,
        realm,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.FORM_MAIN],
    );
  }

  async addRelations(nodeId: number, rootId: number): Promise<any> {
    return this.neo4jService.addRelations(nodeId, rootId);
  }

  async filterDifferenceFormTypes(formTypeMainId: number): Promise<FormType[]> {
    //MERVE
    // async filterDifferenceFormTypes(formTypeMainId: number): Promise<string[]> {// merve
    const allRelatedFormTypes =
      await this.neo4jService.findChildrensByIdAndFilters(
        formTypeMainId,
        [Neo4jLabelEnum.FORM_TYPE_MAIN],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.FORM_TYPE],
        { isDeleted: false, isActive: true },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

    // const allFormTypes = await this.neo4jService.findByLabelAndFilters(
    //   [Neo4jLabelEnum.FORM_TYPE],
    //   { isDeleted: false, isActive: true },
    //   [],
    // );

    return this.formTypes.filter(
      (x) =>
        !allRelatedFormTypes
          .map((y) => y.get('children').properties.name)
          .includes(x?.name),
    );
  }

  async createFormTypeNode(formType: FormType): Promise<any> {
    // MERVE
    return this.neo4jService.createNode(
      {
        name: formType?.name,
        elements: JSON.stringify(formType?.elements),
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        isActive: true,
        key: uuidv4(),
      },
      [Neo4jLabelEnum.FORM_TYPE],
    );
  }

  // async createFormTypeNode(formType: string): Promise<any> { //merve
  //   return this.neo4jService.createNode(
  //     {
  //       name: formType,
  //       canDelete: false,
  //       isDeleted: false,
  //       isCanceled: false,
  //       isActive: true,
  //       key: uuidv4(),
  //     },
  //     [Neo4jLabelEnum.FORM_TYPE],
  //   );
  // }

  async createFormResponseMainNode(realm: string): Promise<any> {
    return this.neo4jService.createNode(
      {
        name: Neo4jLabelEnum.FORM_RESPONSE_MAIN,
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        isActive: true,
        realm,
        key: uuidv4(),
      },
      [Neo4jLabelEnum.FORM_RESPONSE_MAIN],
    );
  }

  async createFormTypeMainNode(realm: string): Promise<any> {
    return this.neo4jService.createNode(
      {
        name: Neo4jLabelEnum.FORM_TYPE_MAIN,
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        isActive: true,
        realm,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.FORM_TYPE_MAIN],
    );
  }
}
