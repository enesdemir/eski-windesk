import gql from "graphql-tag";

export const CREATE_PERSON = gql`
  mutation CreateLimeSurvey($input: createLimeSurveyInput) @api(name: site) {
    createLimeSurvey(input: $input) {
      gsid
      sid
      active
      startDate
      expires
      surveyls_title
      url
      Site {
        name
        referenceUid
      }
    }
  }
`;
