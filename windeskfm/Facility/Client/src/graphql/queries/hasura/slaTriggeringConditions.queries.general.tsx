import gql from "graphql-tag";

export const SLA_TRIGGERING_CONDITIONS = gql`
query Analytical_Sla_Tetikleme_Kosullari($where: analytical_Sla_Tetikleme_Kosullari_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Tetikleme_Kosullari(where: $where, limit: $limit, offset: $offset) {
    Hizmet
    Olay
    Olay_Kodu
    SLA
    Servis
  }
  analytical_Sla_Tetikleme_Kosullari_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;

















