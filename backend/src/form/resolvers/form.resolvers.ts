import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { CreateFormInput, Form, UpdateFormInput } from '../../gql-types';
import { FormService } from '../services/form.service';
import { BadRequestException } from '@nestjs/common';

@Resolver('Form')
export class FormResolver {
  constructor(private readonly formService: FormService) {}

  @Mutation('createForm')
  async createForm(
    @Args('createFormInput') createFormInput: CreateFormInput,
    @Context() context,
  ): Promise<Form> {
    try {
      const headers = context.req.headers;

      return this.formService.createForm(createFormInput, headers);
    } catch (error) {
      // if (error instanceof BadRequestException) {
      //   throw error; // This will send the error response to the client without closing the server
      // }
      // throw new BadRequestException('Unexpected error during form validation');
      throw error;
    }
  }

  @Mutation('updateForm')
  async updateForm(
    @Args('updateFormInput') updateFormInput: UpdateFormInput,
    @Context() context,
  ): Promise<Form> {
    const headers = context.req.headers;

    return this.formService.updateForm(updateFormInput, headers);
  }
}
