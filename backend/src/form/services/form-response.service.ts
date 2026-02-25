import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnum } from '../../common/const/repository.enum';
import { FormResponseRepository } from '../repositories/form-response.repository';
import {
  CreateFormResponseDto,
  UpdateFormResponseDto,
} from '../dtos/formResponse.dto';

@Injectable()
export class FormResponseService {
  constructor(
    @Inject(RepositoryEnum.FORM_RESPONSE)
    private readonly formResponseRepository: FormResponseRepository,
  ) {}

  async createFormResponse(
    createFormResponseDto: CreateFormResponseDto,
  ): Promise<any> {
    try {
      return await this.formResponseRepository.createFormResponse(
        createFormResponseDto,
      );
    } catch (error) {
      throw error;
    }
  }

  async updateFormResponse(
    updateFormResponseDto: UpdateFormResponseDto,
  ): Promise<any> {
    try {
      return await this.formResponseRepository.updateFormResponse(
        updateFormResponseDto,
      );
    } catch (error) {
      throw error;
    }
  }

  async deleteFormResponse(formResponseId: number): Promise<any> {
    try {
      return await this.formResponseRepository.deleteFormResponse(
        formResponseId,
      );
    } catch (error) {
      throw error;
    }
  }

  async submitFormResponse(formId): Promise<any> {
    try {
      return await this.formResponseRepository.submitFormResponse(formId);
    } catch (error) {
      throw error;
    }
  }
}
