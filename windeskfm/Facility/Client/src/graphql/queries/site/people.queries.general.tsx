import gql from "graphql-tag";

export const GET_PEOPLE = gql`
  query People(
    $where: PersonWhere
    $periodWhere2: PeriodWhere
    $options: PersonOptions
    $periodOptions2: PeriodOptions
    $debtWhere2: DebtWhere
    $debtOptions2: DebtOptions
    $userWhere2: VirtualUserWhere
  ) @api(name: generalSite) {
    people(where: $where, options: $options) {
      uid
      user(where: $userWhere2) {
        userReferenceId
      }
      period(where: $periodWhere2, options: $periodOptions2) {
        name
        Debt(where: $debtWhere2, options: $debtOptions2) {
          amount
          dueDate
          isDeleted
          uid
          Space {
            name
          }
        }
      }
    }
  }
`;
