import { Injectable } from '@nestjs/common';
import { PeriodRepository } from '../repositories/period.repository';
import { CreatePeriodInput } from 'src/graphql/gql-types';

@Injectable()
export class PeriodService {
  constructor(private readonly periodRepository: PeriodRepository) {}

  async createPeriod(period: CreatePeriodInput, header) {
    return await this.periodRepository.create(period, header);
  }
}
