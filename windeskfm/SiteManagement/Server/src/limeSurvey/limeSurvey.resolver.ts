import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { GraphQLError } from 'graphql';
import { Public } from 'nest-keycloak-connect';
import { LimeSurveyService } from './services/limeSurvey.service';
import { CreateLimeSurveyInput, GetLimeSurveyUrlInput } from 'src/graphql/gql-types';
// import { CreateLimeSurveyInput } from 'src/graphql/gql-types';

@Resolver()
export class LimeSurveyResolver {
  constructor(private readonly limeSurveyService: LimeSurveyService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('getLimeSurveys')
  async getLimeSurveys(@Context() context) {
    try {
      const { headers } = context.req;
      const surveyList = await this.limeSurveyService.getLimeSurveys(headers);
      return { data: { surveys: surveyList } };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'get LimeSurveys FAILED');
    }
  }

  @Public()
  @Mutation('getLimeSurveysDetail')
  async getLimeSurveysDetail(@Args('input') input: GetLimeSurveyUrlInput, @Context() context) {
    try {
      const { headers } = context.req;
      const surveyDetails = await this.limeSurveyService.getLimeSurveysDetail(input.surveyId, headers);
      console.log('surveyDetails', surveyDetails);
      return { surveys: [surveyDetails] };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'get LimeSurveys FAILED');
    }
  }
  @Public()
  @Mutation('getLimeSurveyUrl')
  async getLimeSurveyUrl(@Args('input') input: GetLimeSurveyUrlInput, @Context() context) {
    try {
      const { headers } = context.req;
      const surveyURL = await this.limeSurveyService.getLimeSurveyUrl(input.surveyId, headers);
      return { data: { url: surveyURL } };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'get LimeSurveys FAILED');
    }
  }
  @Public()
  @Mutation('getLimeSurveyAnswersAsExcel')
  async getLimeSurveyAnswersAsExcel(@Args('input') input: GetLimeSurveyUrlInput, @Context() context) {
    try {
      const { headers } = context.req;
      const base64ExcelAnswers = await this.limeSurveyService.getLimeSurveyAnswersAsExcel(input.surveyId, headers);
      return { data: { excelBase64: base64ExcelAnswers } };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'get survey answers FAILED');
    }
  }
  @Public()
  @Mutation('createLimeSurvey')
  async createLimeSurvey(@Args('input') input: CreateLimeSurveyInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdSurvey = await this.limeSurveyService.createLimeSurvey(input, headers);
      return { createdSurvey: createdSurvey.limeSurveys[0] };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'connect site and survey FAILED');
    }
  }
}
