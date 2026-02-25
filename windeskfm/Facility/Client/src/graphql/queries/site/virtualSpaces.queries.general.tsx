import gql from "graphql-tag";

export const GET_VIRTUAL_SPACES = gql`
  query VirtualSpacesForPeriod(
    $where: VirtualSpaceWhere
    $options: VirtualSpaceOptions
    $periodWhere2: PeriodWhere
    $periodOptions2: PeriodOptions
    $personWhere2: PersonWhere
    $personOptions2: PersonOptions
  ) @api(name: generalSite) {
    virtualSpaces(where: $where, options: $options) {
      isDeleted
      referenceId
      uid
      Period(where: $periodWhere2, options: $periodOptions2) {
        name
        subNo
        uid
        endDate
        periodType
        Debt {
          amount
          dueDate
          uid
        }
        Person(where: $personWhere2, options: $personOptions2) {
          TCKN
          firstName
          lastName
          isDeleted
        }
      }
    }
  }
`;
