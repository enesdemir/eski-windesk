import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { EmailTemplateService } from '../service/email-template.service';

@Resolver("EmailTemplate")
export class EmailTemplateResolver {
  constructor(private readonly emailTemplateService: EmailTemplateService) {}

  @Mutation('createEmailTemplate')
  async createEmailTemplate(
    @Args("input") createEmailServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.emailTemplateService.createEmailTemplate(createEmailServiceInput, headers);
  }


  @Mutation('updateEmailTemplate')
  async updateEmailTemplate(
    @Args("input") updateEmailServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.emailTemplateService.updateEmailTemplate(updateEmailServiceInput, headers);
  }


  @Mutation('deleteEmailTemplate')
  async deleteEmailTemplate(
    @Args('input') deleteEmailServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.emailTemplateService.deleteEmailTemplate(deleteEmailServiceInput, headers);
  }


  @Query('getEmailTemplate')
  async getEmailTemplate(
    @Args('input') getEmailServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.emailTemplateService.getEmailTemplate(getEmailServiceInput, headers);
  }
}
