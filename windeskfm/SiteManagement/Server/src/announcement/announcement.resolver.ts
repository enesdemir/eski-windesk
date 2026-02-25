import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { Public } from 'nest-keycloak-connect';
import { AnnouncementService } from './services/announcement.service';
import { CreateAnnouncementInput } from 'src/graphql/gql-types';

@Resolver()
export class AnnouncementResolver {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Public()
  @Mutation('createAnnouncement')
  async createAnnouncement(@Args('input') announcement: CreateAnnouncementInput, @Context() context) {
    try {
      const { headers } = context.req;
      const result = await this.announcementService.createAnnouncement(announcement, headers);
      return {
        data: result.announcements[0],
        success: true,
        message: 'Announcement created successfully',
      };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Announcement create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
