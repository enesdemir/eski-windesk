import gql from "graphql-tag";
export const SLA_MONITORING_REPORTS_v2_2 = gql`
query Analytical_SLA_Gozlem2($where: analytical_SLA_Gozlem2_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_SLA_Gozlem2(where: $where, limit: $limit, offset: $offset) {
    Durum
    Duzeltme_Alarmi
    Hedef_Duzeltme_Suresi
    Kalan_Duzeltme_Suresi
    Kok_Neden_Aciklamasi
    Mahal_Adi
    Mahal_Kodu
    Olusturan_Kisi
    Olusturma_Zamani
    Service
    Subject
    Talep_No
    Topic
    Type
  }
  analytical_SLA_Gozlem2_aggregate(where: $where) {
    aggregate {
      count
    }
  }
  }
`;