import gql from "graphql-tag";

export const ISSUE_REQUEST_TYPE_SLA_RELATIONS = gql`
  query Analytical_Sla_IssueRequest(
    $limit: Int
    $offset: Int
    $orderBy: [analytical_Sla_IssueRequest_order_by!]
    $where: analytical_Sla_IssueRequest_bool_exp
  ) @api(name: generalHasura) {
    analytical_Sla_IssueRequest(limit: $limit, offset: $offset, order_by: $orderBy, where: $where) {
      Hizmet_Konusu
      Hizmet_Konusu_Id
      Hizmet_Konusu_Kodu
      Ilgili_Servis
      Ilgili_Servis_Id
      Ilgili_Servis_Kodu
      Olay
      Olay_Id
      Olay_Key
      Olay_Kodu
      Olay_Tag
      Olay_Description
    }
  }
`;
