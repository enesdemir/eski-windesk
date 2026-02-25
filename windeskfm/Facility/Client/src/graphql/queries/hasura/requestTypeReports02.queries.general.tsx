import gql from "graphql-tag";

export const Analytical_Dashboard_User_Service_Authorisation_Report = gql`
  query Analytical_Dashboard_User_Service_Authorisation_Report($where: analytical_Dashboard_User_Service_Authorisation_Report_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Dashboard_User_Service_Authorisation_Report(where: $where, limit: $limit, offset: $offset) {
    First_Name
    Last_Name
    Request_Group_Code
    Request_Group_Name
    State
    User_Name
    WorkSpace_Id
    WorkSpace_Name
  }
  analytical_Dashboard_User_Service_Authorisation_Report_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;