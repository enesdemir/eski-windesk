import { Injectable } from '@nestjs/common';
import { LimeSurveyRepository } from '../repositories/limeSurvey.repository';

@Injectable()
export class LimeSurveyService {
  constructor(private readonly limeSurveyRepository: LimeSurveyRepository) {}

  async getLimeSurveys(header) {
    return await this.limeSurveyRepository.getLimeSurveys(header);
  }
  async getLimeSurveysDetail(surveyId, header) {
    return await this.limeSurveyRepository.getLimeSurveysDetail(surveyId, header);
  }
  async getLimeSurveyUrl(surveyId, header) {
    return await this.limeSurveyRepository.getLimeSurveyUrl(surveyId, header);
  }
  async getLimeSurveyAnswersAsExcel(surveyId, header) {
    return await this.limeSurveyRepository.getLimeSurveyAnswersAsExcel(surveyId, header);
  }
  async createLimeSurvey(input, header) {
    return await this.limeSurveyRepository.createLimeSurvey(input, header);
  }
}
