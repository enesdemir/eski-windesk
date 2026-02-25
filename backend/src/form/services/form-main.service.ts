import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnum } from '../../common/const/repository.enum';
import {
  FormMainRepository,
  FormType,
} from '../repositories/form-main.repository';
import { plainToInstance } from 'class-transformer';
import { CreateFormTypesDto } from '../dtos/create.formTypes.dto';
import { validateSync } from 'class-validator';

@Injectable()
export class FormMainService {
  constructor(
    @Inject(RepositoryEnum.FORM_MAIN)
    private readonly formMainRepository: FormMainRepository,
    @Inject('FORM_TYPES') private formTypes: FormType[], //MERVE
  ) {}

  async createFormMain(createFormMainDto): Promise<any> {
    try {
      const { realm, label, isConnectedWithRoot } = createFormMainDto;
      let root;

      if (isConnectedWithRoot) {
        root = await this.formMainRepository.checkRootConnection(label, realm);
      }

      let formMainNode =
        await this.formMainRepository.checkExistingFormMain(realm);

      if (!formMainNode) {
        formMainNode = await this.formMainRepository.createNewFormMain(realm);
      }

      await this.createFormTypeMain(formMainNode.identity.low, realm);
      await this.createFormResponseMain(formMainNode.identity.low, realm);

      if (isConnectedWithRoot) {
        await this.formMainRepository.addRelations(
          formMainNode.identity.low,
          root.identity.low,
        );
      }

      return { formMainNode };
    } catch (error) {
      throw error;
    }
  }

  private async createFormTypes(formTypeMainNodeId: number): Promise<any> {
    try {
      const differenceFormTypes =
        await this.formMainRepository.filterDifferenceFormTypes(
          formTypeMainNodeId,
        );
      const formTypes = [];

      for (const formType of differenceFormTypes) {
        const formTypeNode =
          await this.formMainRepository.createFormTypeNode(formType);
        formTypes.push(formTypeNode);
        await this.formMainRepository.addRelations(
          formTypeNode.identity.low,
          formTypeMainNodeId,
        );
      }

      return formTypes;
    } catch (error) {
      throw error;
    }
  }

  private async createFormTypeMain(
    formMainNodeId: number,
    realm: string,
  ): Promise<any> {
    try {
      let formTypeMainNode =
        await this.formMainRepository.checkExistingFormTypeMain(realm);

      if (!formTypeMainNode) {
        formTypeMainNode =
          await this.formMainRepository.createFormTypeMainNode(realm);
        await this.formMainRepository.addRelations(
          formTypeMainNode?.identity?.low,
          formMainNodeId,
        );
      }

      await this.createFormTypes(formTypeMainNode.identity.low);

      return formTypeMainNode;
    } catch (error) {
      throw error;
    }
  }

  private async createFormResponseMain(formMainNodeId: number, realm: string) {
    try {
      const existingFormResponseMainNode =
        await this.formMainRepository.checkExistingFormResponseMain(realm);

      if (!existingFormResponseMainNode) {
        const formResponseMainNode =
          await this.formMainRepository.createFormResponseMainNode(realm);
        await this.formMainRepository.addRelations(
          formResponseMainNode?.identity?.low,
          formMainNodeId,
        );
      }
    } catch (error) {
      throw error;
    }
  }

}
