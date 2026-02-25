import { Injectable } from '@nestjs/common';
import { AccrualInput, AccrualPDFInput, CreateDebtInput } from 'src/graphql/gql-types';
import { DebtRepository } from '../repositories/debt.repository';

@Injectable()
export class DebtService {
  constructor(private readonly debtRepository: DebtRepository) {}

  async createDebt(debt: CreateDebtInput, header) {
    return await this.debtRepository.create(debt, header);
  }
  async generatAccrual(accrualInput: AccrualInput, header) {
    return await this.debtRepository.generatAccrual(accrualInput, header);
  }
  async generateAccrualPDF(accrualInput: AccrualPDFInput, header) {
    return await this.debtRepository.generateAccrualPDF(accrualInput, header);
  }
}
