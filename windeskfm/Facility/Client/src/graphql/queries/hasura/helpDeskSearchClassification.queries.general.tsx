import gql from "graphql-tag";

export const HELP_DESK_HASURASEARCH_CLASSIFICATIONS = gql`
query Analytical_Search_Classification($where: analytical_Search_Classification_bool_exp) @api(name: generalHasura) {
  analytical_Search_Classification(where: $where) {
    Classification_Code
    Classification_Id
    Classification_Name
    Type
    language
  }
}
`;
