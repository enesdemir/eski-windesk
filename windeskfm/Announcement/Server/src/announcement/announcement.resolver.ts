import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AnnouncementService } from './announcement.service';
import { AddIntegrationToAnnouncementInput, CreateAnnouncementInput, CreateAnnouncementIntegrationInput, UpdateAnnouncementInput, UpdateAnnouncementIntegrationInput } from 'src/graphql/gql-types';


@Resolver()
export class AnnouncementResolver {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Mutation('createAnnouncement')
  createAnnouncement(
    @Args('createAnnouncementInput') createAnnouncementInput:CreateAnnouncementInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.announcementService.createAnnouncement(createAnnouncementInput, headers);
  }

  @Mutation('addIntegrationToAnnouncement')
  addIntegrationToAnnouncement(
    @Args('addIntegrationToAnnouncementInput') addIntegrationToAnnouncementInput:AddIntegrationToAnnouncementInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.announcementService.addIntegrationToAnnouncement(addIntegrationToAnnouncementInput, headers);
  }

  @Mutation('createAnnouncementIntegration')
  createAnnouncementIntegration(
    @Args('createAnnouncementIntegrationInput') createAnnouncementIntegrationInput:CreateAnnouncementIntegrationInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    console.log(createAnnouncementIntegrationInput);
    
    return this.announcementService.createAnnouncementIntegration(createAnnouncementIntegrationInput, headers);
  }

  @Mutation('updateAnnouncementIntegration')
  updateAnnouncementIntegration(
    @Args('updateAnnouncementIntegrationInput') updateAnnouncementIntegrationInput:UpdateAnnouncementIntegrationInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.announcementService.updateAnnouncementIntegration(updateAnnouncementIntegrationInput, headers);
  }

  @Mutation('updateAnnouncement')
  updateAnnouncement(
    @Args('updateAnnouncementInput') updateAnnouncementInput:UpdateAnnouncementInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.announcementService.updateAnnouncement(updateAnnouncementInput, headers);
  }

  @Query('test')
  handleSchedulerCronTasks() {
    return this.announcementService.test();
  }
}
