import gql from "graphql-tag";

export const GET_LIME_SURVEYS = gql`
  mutation GetLimeSurveys @api(name: site) {
    getLimeSurveys {
      data {
        surveys
      }
    }
  }
`;
export const GET_LIME_SURVEY_URL = gql`
  mutation GetLimeSurveyUrl($input: GetLimeSurveyUrlInput) @api(name: site) {
    getLimeSurveyUrl(input: $input) {
      data {
        url
      }
    }
  }
`;
export const GET_LIME_SURVEY_ANSWERS_AS_XLS = gql`
  mutation GetLimeSurveyAnswersAsExcel($input: getLimeSurveyAnswersAsExcelInput) @api(name: site) {
    getLimeSurveyAnswersAsExcel(input: $input) {
      data {
        excelBase64
      }
    }
  }
`;
