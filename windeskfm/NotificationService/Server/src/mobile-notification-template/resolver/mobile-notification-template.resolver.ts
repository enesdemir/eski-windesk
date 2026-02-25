import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { MobileNotificationTemplateService } from '../service/mobile-notification-template.service';

@Resolver('MobileNotificationTemplate')
export class MobileNotificationTemplateResolver {
  constructor(private readonly mobileNotificationTemplateService: MobileNotificationTemplateService) {}

  @Mutation('createMobileNotificationTemplate')
  async createMobileNotificationTemplate(
    @Args('input') createMobileNotificationServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.mobileNotificationTemplateService.createMobileNotificationTemplate(
      createMobileNotificationServiceInput,
      headers,
    );
  }

  @Mutation('updateMobileNotificationTemplate')
  async updateMobileNotificationTemplate(
    @Args('input') updateMobileNotificationServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.mobileNotificationTemplateService.updateMobileNotificationTemplate(
      updateMobileNotificationServiceInput,
      headers,
    );
  }

  @Mutation('deleteMobileNotificationTemplate')
  async deleteMobileNotificationTemplate(
    @Args('input') deleteMobileNotificationServiceInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;

    return await this.mobileNotificationTemplateService.deleteMobileNotificationTemplate(
      deleteMobileNotificationServiceInput,
      headers,
    );
  }
}
