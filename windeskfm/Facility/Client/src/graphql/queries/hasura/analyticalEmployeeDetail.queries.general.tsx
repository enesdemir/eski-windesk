import gql from "graphql-tag";

export const ANALYTICAL_EMPLOYEE_DETAIL = gql`
query Analytical_Employee_Detail(
  $where: analytical_Employee_Detail_bool_exp
  $limit: Int
  $offset: Int
) @api(name: generalHasura) {
  analytical_Employee_Detail(where: $where, limit: $limit, offset: $offset) {
    Card_Number
    Company
    Created_Date
    Departmant
    Email
    Employee_Category
    Employee_Pid
    Employee_Status
    First_Name
    Gender
    Identity_Number
    Job_Title
    Last_Name
    Phone
    Update_Date
    Update_Status_Date
    User_Is_Active
    Username
  }
  analytical_Employee_Detail_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;

