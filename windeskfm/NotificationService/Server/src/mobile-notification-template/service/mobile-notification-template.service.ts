import { Injectable } from '@nestjs/common';
import { MobileNotificationTemplateRepository } from '../repository/mobile-notification-template.repository';
import {
  CreateMobileNotificationTemplateInput,
  DeleteMobileNotificationTemplateInput,
  GetMobileNotificationTemplateInput,
  UpdateMobileNotificationTemplateInput,
} from 'src/graphql/gql-types';
import { MobileNotificationTemplateEntity } from 'src/common/baseobject/base.mobile_notification.object';
import { extractKeys } from 'src/common/func/common.func';

@Injectable()
export class MobileNotificationTemplateService {
  constructor(private readonly mobileNotificationTemplateRepository: MobileNotificationTemplateRepository) {}

  async createMobileNotificationTemplate({ name, title, description }: CreateMobileNotificationTemplateInput, header) {
    try {
      const templateEntity = new MobileNotificationTemplateEntity();
      let { mobileNotificationTemplates } =
        await this.mobileNotificationTemplateRepository.mobileNotificationTemplateModel.create({
          input: [
            {
              ...templateEntity,
              title,
              description,
              name,
            },
          ],
        });

      await this.mobileNotificationTemplateRepository.mobileNotificationTemplatesMainModel.update({
        where: {
          realm: header?.realm,
        },
        connect: {
          parentOfMobileNotificationTemplate: [
            {
              where: { node: { key: mobileNotificationTemplates[0].key } },
              edge: { isDeleted: false },
            },
          ],
        },
      });

      return mobileNotificationTemplates;
    } catch (error) {
      throw error;
    }
  }

  async updateMobileNotificationTemplate({ title, description, key }: UpdateMobileNotificationTemplateInput, header) {
    try {
      const updateData: any = {
        title,
        description,
      };

      let mobileNotificationTemplate =
        await this.mobileNotificationTemplateRepository.mobileNotificationTemplateModel.update({
          where: {
            key,
          },
          update: updateData,
        });

      return mobileNotificationTemplate[0];
    } catch (error) {
      throw error;
    }
  }

  async deleteMobileNotificationTemplate({ key }: DeleteMobileNotificationTemplateInput, header) {
    try {
      let mobileNotificationTemplate =
        await this.mobileNotificationTemplateRepository.mobileNotificationTemplateModel.update({
          where: {
            key,
          },
          update: {
            isDeleted: true,
          },
        });

      return mobileNotificationTemplate[0];
    } catch (error) {
      throw error;
    }
  }

  async getMobileNotificationTemplate({ key }) {
    try {
      let mobileNotificationTemplate =
        await this.mobileNotificationTemplateRepository.mobileNotificationTemplateModel.find({
          where: {
            key,
            isDeleted: false,
          }
        })
      return mobileNotificationTemplate.length > 0 ? mobileNotificationTemplate[0] : null;
    } catch (error) {
      throw error;
    }
  }
}
