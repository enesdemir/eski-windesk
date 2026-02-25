import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ActivationService } from '../services/activation.service';
//import { Namespace } from '@signumtte/audit-log';
import { CreateActivationInput, VerifyActivationInput } from 'src/graphql/gql-types';
import { Public, Unprotected } from 'nest-keycloak-connect';

@Controller('activation')
export class ActivationController {
  constructor(private readonly activationService: ActivationService) {}

  //@Namespace('activation-create')
  @Post('create')
  async createActivation(@Body() payload: CreateActivationInput) {
    return {
      data: await this.activationService.createActivation(payload),
      success: true,
      message: 'Activation key created successfully',
      statusCode: 200,
    };
  }

  //@Namespace('activation-verify')
  @Post('verify')
  @Unprotected()
  async verifyActivation(@Body() payload: VerifyActivationInput) {
    return {
      data: await this.activationService.verifyActivation(payload),
      success: true,
      message: 'Activation key verified successfully',
      statusCode: 200,
    };
  }

  //@Namespace('activation-invalidate')
  @Delete('invalidate/:uid')
  async invalidateActivation(@Param('uid') uid: string) {
    return {
      data: await this.activationService.invalidateActivation(uid),
      success: true,
      message: 'Activation key invalidated successfully',
      statusCode: 200,
    };
  }

  //@Namespace('activation-get-user')
  @Get('user/:userId')
  async getUserActivations(@Param('userId') userId: string) {
    return {
      data: await this.activationService.getUserActivations(userId),
      success: true,
      message: 'User activation keys retrieved successfully',
      statusCode: 200,
    };
  }
}
