import { gql } from '@apollo/client';

export const GET_ALL_CLASSIFICATIONS = gql`
query Brdg_Classification($where: brdg_Classification_bool_exp) @api(name: generalHasura) {
  brdg_Classification(where: $where) {
    Classification_Code
    Classification_Id
    Classification_Name
    Classification_Type
    language
  }
}
`;
