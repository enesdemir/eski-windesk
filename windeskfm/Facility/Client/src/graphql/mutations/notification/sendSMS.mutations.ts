import gql from "graphql-tag";

export const SEND_SMS = gql`
  mutation SendSms($input: SendSmsInput!) @api(name: notification) {
    sendSms(input: $input) {
      message
      result {
        message
        status
      }
      statusCode
      success
    }
  }
`;
