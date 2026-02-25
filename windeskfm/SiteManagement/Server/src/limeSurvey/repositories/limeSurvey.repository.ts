import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpService } from '@nestjs/axios';
import { LimeSurveyModelClass } from '../model/limeSurvey.model';

@Injectable()
export class LimeSurveyRepository extends LimeSurveyModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async getLimeSurveys(header) {
    try {
      const sessionKey = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_session_key',
          params: [process.env.LIMESURVEY_USERNAME, process.env.LIMESURVEY_PASSWORD],
          id: 1,
        })
        .then((response) => {
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveysList = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'list_surveys',
          params: [sessionKey],
          id: 1,
        })
        .then((response) => {
          if (response.data.error) {
            throw response.data.error;
          }
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });

      return surveysList;
    } catch (error) {
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async getLimeSurveysDetail(surveyId, header) {
    try {
      const sessionKey = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_session_key',
          params: [process.env.LIMESURVEY_USERNAME, process.env.LIMESURVEY_PASSWORD],
          id: 1,
        })
        .then((response) => {
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveyDetail = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_survey_properties',
          params: [sessionKey, surveyId, null],
          id: 1,
        })
        .then((response) => {
          if (response.data.error) {
            throw response.data.error;
          }
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });

      return surveyDetail;
    } catch (error) {
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async getLimeSurveyUrl(surveyId, header) {
    try {
      const sessionKey = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_session_key',
          params: [process.env.LIMESURVEY_USERNAME, process.env.LIMESURVEY_PASSWORD],
          id: 1,
        })
        .then((response) => {
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveyLang = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_survey_properties',
          params: [sessionKey, surveyId, ['language', 'active']],
          id: 1,
        })
        .then((response) => {
          if (response.data.error) {
            throw response.data.error;
          }
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveyUrl = process.env.LIMESURVEY_URL + surveyId + '?lang=' + surveyLang.language;

      return surveyUrl;
    } catch (error) {
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async getLimeSurveyAnswersAsExcel(surveyId, header) {
    try {
      const sessionKey = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_session_key',
          params: [process.env.LIMESURVEY_USERNAME, process.env.LIMESURVEY_PASSWORD],
          id: 1,
        })
        .then((response) => {
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveyLang = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'get_survey_properties',
          params: [sessionKey, surveyId, ['language', 'active']],
          id: 1,
        })
        .then((response) => {
          if (response.data.error) {
            throw response.data.error;
          }
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      const surveyAnswers = await this.httpService.axiosRef
        .post(process.env.LIMESURVEY_URL + 'admin/remotecontrol', {
          method: 'export_responses',
          params: [sessionKey, surveyId, 'xls', null, 'all', surveyLang.language, null, null],
          id: 1,
        })
        .then((response) => {
          if (response.data.error) {
            throw response.data.error;
          }
          return response.data.result;
        })
        .catch((error) => {
          throw error;
        });
      return surveyAnswers;
    } catch (error) {
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async createLimeSurvey(input, header) {
    try {
      const isExist = await this.LimeSurveyModel.find({
        where: { sid: input.sid || '' },
      });
      if (isExist.length > 0) {
        const updatedSurvey = await this.LimeSurveyModel.update({
          where: { sid: input.sid || '' },
          update: {
            active: input.active,
            surveyls_title: input.surveyls_title,
            expires: input.expires,
            startDate: input.startDate,
            gsid: input.gsid,
            url: input.url,
            Site: [
              {
                disconnect: [{ where: { node: { NOT: { uid: ' ' } } } }],
                connect: input.Site.map((node) => ({ where: { node: { uid: node.referenceUid || '' } } })),
              },
            ],
          },
        });
        console.log('updatedSurvey', updatedSurvey);
        return updatedSurvey;
      } else {
        const createdSurvey = await this.LimeSurveyModel.create({
          input: [
            {
              active: input.active,
              surveyls_title: input.surveyls_title,
              expires: input.expires,
              startDate: input.startDate,
              gsid: input.gsid,
              sid: input.sid,
              url: input.url,
              Site: {
                connect: input.Site.map((node) => ({ where: { node: { uid: node.referenceUid || '' } } })),
              },
            },
          ],
        });
        console.log('createdSurvey', createdSurvey);
        return createdSurvey;
      }
    } catch (error) {
      console.log('error', error);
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
