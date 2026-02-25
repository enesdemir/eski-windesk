import { Injectable } from '@nestjs/common';
import { EmailTemplateRepository } from '../repository/email-template.repository';
import { CreateEmailTemplateInput, DeleteEmailTemplateInput, GetEmailTemplateByKeyInput, GetEmailTemplateInput, UpdateEmailTemplateInput } from 'src/graphql/gql-types';
import { EmailTemplateEntity } from 'src/common/baseobject/base.email.object';
import { extractKeys } from 'src/common/func/common.func';

@Injectable()
export class EmailTemplateService {
  constructor(private readonly emailTemplateRepository: EmailTemplateRepository) {}


  async createEmailTemplate({ name }: CreateEmailTemplateInput, header) {
    try {

      const templateEntity = new EmailTemplateEntity();
      let templateJson=JSON.stringify(
        {
          "root": {
            "type": "EmailLayout",
            "data": {
              "backdropColor": "#F5F5F5",
              "canvasColor": "#FFFFFF",
              "textColor": "#262626",
              "fontFamily": "MODERN_SANS",
              "childrenIds": []
            }
          }
        });

      let {emailTemplates} = await this.emailTemplateRepository.emailTemplateModel.create({
        input: [
          {
            ...templateEntity,
            templateJson,
            name
          },
        ],
      });

      await this.emailTemplateRepository.emailTemplatesMainModel.update({
        where: {
          realm: header?.realm,
        },
        connect: {
          parentOfEmailTemplate: [
            {
              where: { node: { key: emailTemplates[0].key } },
              edge: { isDeleted: false },
            },
          ],
        },
      });

      return emailTemplates;
    } catch (error) {
      throw error;
    }
  }

  async updateEmailTemplate({ templateJson,key }: UpdateEmailTemplateInput, header) {
    try {

      const keys= extractKeys(templateJson);
 
      const updateData: any = {
        templateJson,
      };

      updateData.templateKeys = keys;
      
      let emailTemplate = await this.emailTemplateRepository.emailTemplateModel.update({
        where:{
          key
        },
        update:updateData
      })

      return emailTemplate[0];
    } catch (error) {
      throw error;
    }
  }

  async deleteEmailTemplate({ key }: DeleteEmailTemplateInput, header) {
    try {

      let emailTemplate = await this.emailTemplateRepository.emailTemplateModel.update({
        where:{
          key
        },
        update:{
          isDeleted:true
        }
      })

      return emailTemplate[0];
    } catch (error) {
      throw error;
    }
  }
  
  async getEmailTemplate({id}:GetEmailTemplateInput,header){
    const {realm} = header;
    try {
      let emailTemplates=  await this.emailTemplateRepository.emailTemplateModel.find({where:{
          id,
          isDeleted:false,
          emailTemplateMain_ALL:{
            realm
          }
        },});

        return emailTemplates;

    } catch (error) {
      throw error;
    }
  }
 async getEmailTemplateByKey({key}:GetEmailTemplateByKeyInput,header){
    const {realm} = header;
    try {
      let emailTemplates=  await this.emailTemplateRepository.emailTemplateModel.find({where:{
          key,
          isDeleted:false,
          emailTemplateMain_ALL:{
            realm
          }
        },});

        return emailTemplates;

    } catch (error) {
      throw error;
    }
  }

}
