import gql from "graphql-tag";

export const REQUEST_ACCESS_DATA = gql`
  query Analytical_Talep_Veri_Seti_Yetkilendirme($where: analytical_Talep_Veri_Seti_Yetkilendirme_bool_exp)
  @api(name: generalHasura) {
    analytical_Talep_Veri_Seti_Yetkilendirme(where: $where) {
      Request_Group
      User_Name
      WorkSpace_Id
      WorkSpace_Name
    }
  }
`;
