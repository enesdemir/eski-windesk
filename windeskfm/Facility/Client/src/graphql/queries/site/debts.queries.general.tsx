import gql from "graphql-tag";

export const GET_DEPTS = gql`
  query Debts($where: DebtWhere, $periodWhere2: PeriodWhere, $spaceWhere2: VirtualSpaceWhere) @api(name: generalSite) {
    debts(where: $where) {
      amount
      uid
      dueDate
      createdAt
      isDeleted
      Period(where: $periodWhere2) {
        name
        uid
        subNo
        startDate
        space(where: $spaceWhere2) {
          name
          uid
          Site {
            name
            uid
          }
        }
      }
    }
  }
`;
