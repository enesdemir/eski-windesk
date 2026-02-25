import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnum } from '../../common/const/repository.enum';
import { FormRepository } from '../repositories/form.repository';

@Injectable()
export class FormService {
  constructor(
    @Inject(RepositoryEnum.FORM)
    private readonly formRepository: FormRepository,
  ) {}

  async createForm(createFormDto, headers): Promise<any> {
    try {
      const validateFormInput={
        formTypeId: createFormDto.formTypeId,
        formJson: createFormDto.formJson,
      }
      await this.validateForm(validateFormInput,"create");
      return await this.formRepository.createForm(createFormDto, headers);
    } catch (error) {
      throw error;
    }
  }

  async updateForm(updateFormDto, headers): Promise<any> {
    try {
      const validateFormInput = {
        formId: updateFormDto.id,
        formJson: updateFormDto.formJson,
      }
      await this.validateForm(validateFormInput, "update");
      return await this.formRepository.updateForm(updateFormDto, headers);
    } catch (error) {
      throw error;
    }
  }

  private async validateForm(formData, actionStatus: "create" | "update") {
    try {
      return await this.formRepository.validateForm(formData, actionStatus);
    } catch (error) {
      throw error;
    }
  }
}
