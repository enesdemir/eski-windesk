import { Injectable } from '@nestjs/common';
import { CreateAnnouncementInput } from 'src/graphql/gql-types';
import { AnnouncementRepository } from '../repositories/announcement.repository';
@Injectable()
export class AnnouncementService {
  constructor(private readonly announcementRepository: AnnouncementRepository) {}

  async createAnnouncement(announcement: CreateAnnouncementInput, header) {
    return await this.announcementRepository.create(announcement, header);
  }
}
