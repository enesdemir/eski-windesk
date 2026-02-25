import { Injectable, Logger } from '@nestjs/common';
import { ActivationRepository } from '../repositories/activation.repository';
import { CreateActivationInput, VerifyActivationInput } from 'src/graphql/gql-types';

@Injectable()
export class ActivationService {
  private readonly logger = new Logger(ActivationService.name);

  constructor(private readonly activationRepository: ActivationRepository) {}

  async createActivation(input: any) {
    this.logger.log('Creating activation with input:', input);

    try {
      const result = await this.activationRepository.createActivation({
        userId: input.userId,
        customer: input.customer,
        customerStage: input.customerStage,
        phoneNumber: input.phoneNumber,
      });

      this.logger.log('Activation created successfully:', result);

      return result;
    } catch (error) {
      this.logger.error('Failed to create activation:', error);
      throw error;
    }
  }

  async verifyActivation(input: VerifyActivationInput) {
    this.logger.log(`Verifying activation with hash: ${input.hash}`);
    return await this.activationRepository.verifyActivation(input.hash);
  }

  async invalidateActivation(uid: string) {
    this.logger.log(`Invalidating activation with uid: ${uid}`);
    return await this.activationRepository.invalidateActivation(uid);
  }

  async getUserActivations(userId: string) {
    return await this.activationRepository.getUserActivations(userId);
  }
}
