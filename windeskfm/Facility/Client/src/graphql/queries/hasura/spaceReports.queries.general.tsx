import gql from "graphql-tag";

export const SPACE_REPORTS = gql`

query Brdg_Facility_Structure($where: brdg_Facility_Structure_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura){
  brdg_Facility_Structure(where: $where, limit: $limit, offset: $offset) {
    Space_Code
    Space_Name
    Space_ArchitecturalCode
    Space_ArchitecturalName
    Building_Name
    Block_Name
    Floor_Name
    Net_Area
    Space_Priority
    Space_OmniClass13
    Space_Status
    Space_Description
    Space_PhoneNumbers
  }
  brdg_Facility_Structure_aggregate {
    aggregate {
      count
    }
  }
}
`;
