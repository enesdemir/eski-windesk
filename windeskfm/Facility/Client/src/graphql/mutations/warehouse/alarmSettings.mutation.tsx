import gql from "graphql-tag";

export const CREATE_ALARM_SETTINGS = gql`
  mutation CreateAlarmSetting($input: CreateAlarmSettingInput) @api(name: warehouse) {
    createAlarmSetting(input: $input) {
      data {
        emailFlag
        smsFlag
        notificationFlag
        thresholdType
        emailUserUids
        smsUserUids
        notificationUserUids
        StockThresholdUID
      }
      message
      statusCode
      success
    }
  }
`;
