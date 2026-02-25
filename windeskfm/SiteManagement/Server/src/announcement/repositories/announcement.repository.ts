import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import { AnnouncementModelClass } from '../model/announcement.model';
import { CreateAnnouncementInput } from 'src/graphql/gql-types';

@Injectable()
export class AnnouncementRepository extends AnnouncementModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(announcement: CreateAnnouncementInput, header) {
    try {
      if (!announcement?.siteUids || announcement?.siteUids.length === 0) {
        throw new Error('Site UIDs are required to create an announcement.');
      }
      const input = announcement.document
        ? {
            input: [
              {
                content: announcement.content,
                title: announcement.title,
                link: announcement.link,
                type: announcement.type,
                Document: {
                  create: announcement.document.map((doc) => ({ node: { name: doc.name, url: doc.url } })),
                },
                Site: {
                  connect: announcement?.siteUids.map((siteUid) => ({ where: { node: { uid: siteUid } } })),
                },
              },
            ],
          }
        : {
            input: [
              {
                content: announcement.content,
                title: announcement.title,
                link: announcement.link,
                type: announcement.type,

                Site: {
                  connect: announcement?.siteUids.map((siteUid) => ({ where: { node: { uid: siteUid } } })),
                },
              },
            ],
          };
      const createdAnnouncement = await this.AnnouncementModel.create(input);
      return createdAnnouncement;
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
}
