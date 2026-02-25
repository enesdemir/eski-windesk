import gql from "graphql-tag";

export const GET_ALARM_SETTINGS = gql`
  query AlarmSettings($where: AlarmSettingWhere) @api(name: generalWarehouse) {
    alarmSettings(where: $where) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      emailFlag
      smsFlag
      notificationFlag
      thresholdType
      emailUserUids
      smsUserUids
      notificationUserUids
      StockThreshold {
        uid
      }
    }
  }
`;
