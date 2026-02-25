import gql from "graphql-tag";

export const SLA_MONITORING_REPORTS = gql`
  query Analytical_SLA_Gozlem($where: analytical_SLA_Gozlem_bool_exp, $limit: Int, $offset: Int)
  @api(name: generalHasura) {
    analytical_SLA_Gozlem(where: $where, limit: $limit, offset: $offset) {
      Durum
      Duzeltme_Alarmi
      Hedef_Duzeltme_Suresi
      Kalan_Duzeltme_Suresi
      Kok_Neden_Aciklamasi
      Konu
      Mahal_Adi
      Mahal_Kodu
      Olay
      Olusturan_Kisi
      Olusturma_Zamani
      Servis
      Talep_No
    }
    analytical_SLA_Gozlem_aggregate(where: $where) {
      aggregate {
        count
      }
    }
  }
`;

// Single query to get all status counts in one request
export const SLA_MONITORING_STATUS_COUNTS = gql`
  query Analytical_SLA_Gozlem_StatusCounts(
    $zamaniVarWhere: analytical_SLA_Gozlem_bool_exp
    $kritikWhere: analytical_SLA_Gozlem_bool_exp
    $zamaniGecmisWhere: analytical_SLA_Gozlem_bool_exp
    $beklemedeWhere: analytical_SLA_Gozlem_bool_exp
    $yanitlamaSurecindeWhere: analytical_SLA_Gozlem_bool_exp
  ) @api(name: generalHasura) {
    zamaniVar: analytical_SLA_Gozlem_aggregate(where: $zamaniVarWhere) {
      aggregate {
        count
      }
    }
    kritik: analytical_SLA_Gozlem_aggregate(where: $kritikWhere) {
      aggregate {
        count
      }
    }
    zamaniGecmis: analytical_SLA_Gozlem_aggregate(where: $zamaniGecmisWhere) {
      aggregate {
        count
      }
    }
    beklemede: analytical_SLA_Gozlem_aggregate(where: $beklemedeWhere) {
      aggregate {
        count
      }
    }
    yanitlamaSurecinde: analytical_SLA_Gozlem_aggregate(where: $yanitlamaSurecindeWhere) {
      aggregate {
        count
      }
    }
  }
`;

// Query to get Durum values (distinct values should be handled on client side)
export const SLA_MONITORING_DISTINCT_DURUM = gql`
  query Analytical_SLA_Gozlem_Distinct_Durum(
    $where: analytical_SLA_Gozlem_bool_exp
    $orderBy: [analytical_SLA_Gozlem_order_by!]
  ) @api(name: generalHasura) {
    analytical_SLA_Gozlem(where: $where, order_by: $orderBy) {
      Durum
    }
  }
`;

// Query to get Servis values (distinct values should be handled on client side)
export const SLA_MONITORING_DISTINCT_SERVIS = gql`
  query Analytical_SLA_Gozlem_Distinct_Servis(
    $where: analytical_SLA_Gozlem_bool_exp
    $orderBy: [analytical_SLA_Gozlem_order_by!]
  ) @api(name: generalHasura) {
    analytical_SLA_Gozlem(where: $where, order_by: $orderBy) {
      Servis
    }
  }
`;
