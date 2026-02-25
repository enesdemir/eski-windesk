import gql from "graphql-tag";

export const ANALYTICAL_USER_AUTHORISATION = gql`
  query Analytical_User_Authorisation(
    $where: analytical_User_Authorisation_bool_exp
    $limit: Int
    $offset: Int
  ) @api(name: generalHasura) {
    analytical_User_Authorisation(where: $where, limit: $limit, offset: $offset) {
      Company
      Email
      Employee_Pid
      Employee_Status
      Groups
      Name_Surname
      Roles
      Services
      Username
    }
    analytical_User_Authorisation_aggregate(where: $where) {
      aggregate {
        count
      }
    }
  }
`;
