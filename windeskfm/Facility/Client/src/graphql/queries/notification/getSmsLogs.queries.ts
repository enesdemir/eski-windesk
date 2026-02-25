import { gql } from "@apollo/client";

export const GET_SMS_LOGS = gql`
  query GetSmsLogs($filter: SmsLogsFilterInput, $pagination: PaginationInput) @api(name: notification) {
    getSmsLogs(filter: $filter, pagination: $pagination) {
      items {
        content
        createdAt
        person
        status
        to
        periodUid
      }
      limit
      offset
    }
  }
`;
