import { Injectable } from '@nestjs/common';
import { CreateCompanyInput } from 'src/graphql/gql-types';
import { CompanyRepository } from '../repositories/company.repository';
@Injectable()
export class CompanyService {
  constructor(private readonly companyRepository: CompanyRepository) {}

  async createCompany(company: CreateCompanyInput, header) {
    return await this.companyRepository.create(company, header);
  }
}
