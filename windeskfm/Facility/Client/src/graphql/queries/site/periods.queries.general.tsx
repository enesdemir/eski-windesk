import gql from "graphql-tag";

export const GET_PERIODS = gql`
  query Periods($where: PeriodWhere, $options: PeriodOptions) @api(name: generalSite) {
    periods(where: $where, options: $options) {
      name
      startDate
      uid
      subNo
      endDate
      periodType
      createdAt
      space {
        name
        uid
        referenceId
      }
      Person {
        email
        TCKN
        firstName
        lastName
        uid
        phone
      }
      PersonConnection {
        totalCount
      }
    }
  }
`;
