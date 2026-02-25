import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ActivationService } from './services/activation.service';
import { CreateActivationInput, VerifyActivationInput } from 'src/graphql/gql-types';
import { Unprotected } from 'nest-keycloak-connect';

@Resolver()
export class ActivationResolver {
  constructor(private readonly activationService: ActivationService) {}

  @Mutation('createActivation')
  async createActivation(@Args('input') input: CreateActivationInput) {
    try {
      const createdActivation = await this.activationService.createActivation(input);

      console.log('createdddd', createdActivation);
      return {
        data: createdActivation,
        success: true,
        message: 'Activation key created successfully',
        statusCode: 200,
      };
    } catch (err) {
      console.log('err', err);
      return {
        data: {},
        success: false,
        message: err.message || 'An error occurred',
        statusCode: 500,
      };
    }
  }

  @Unprotected()
  @Mutation('verifyActivation')
  async verifyActivation(@Args('input') input: VerifyActivationInput) {
    try {
      const verificationResult = await this.activationService.verifyActivation(input);

      return {
        data: verificationResult,
        success: true,
        message: 'Activation key verified successfully',
        statusCode: 200,
      };
    } catch (err) {
      console.log('err', err);
      return {
        data: {},
        success: false,
        message: err.message || 'An error occurred',
        statusCode: 500,
      };
    }
  }

  @Mutation('invalidateActivation')
  async invalidateActivation(@Args('uid') uid: string) {
    try {
      const invalidatedActivation = await this.activationService.invalidateActivation(uid);

      return {
        data: invalidatedActivation,
        success: true,
        message: 'Activation key invalidated successfully',
        statusCode: 200,
      };
    } catch (err) {
      console.log('err', err);
      return {
        data: {},
        success: false,
        message: err.message || 'An error occurred',
        statusCode: 500,
      };
    }
  }

  // @Query('getUserActivations')
  // async getUserActivations(@Args('userId') userId: string) {
  //   try {
  //     const activations = await this.activationService.getUserActivations(userId);

  //     return activations;
  //   } catch (err) {
  //     console.log('err', err);
  //     throw err;
  //   }
  // }
}
