import gql from "graphql-tag";

export const CATEGORY_PROTOCOL_REPORTS = gql`
query Analytical_Dashboard_Category_Protocol(
  $limit: Int
  $offset: Int
  $where: analytical_Dashboard_Category_Protocol_bool_exp
  $analyticalDashboardCategoryProtocolAggregateWhere2: analytical_Dashboard_Category_Protocol_bool_exp
) @api(name: generalHasura) {
  analytical_Dashboard_Category_Protocol(limit: $limit, offset: $offset, where: $where) {
    Kategori_Protokolu
    Performans_Parametresi
    Performans_Parametre_Aciklamasi
    Hizmet_Kodu
    Hizmet
    Konu
    Olay
    Onem_Derecesi
    HYS_Sinif
    HDS_Sinif
    Hedef_Yanitlama
    Hedef_Duzeltme
    HE_Orani
    HYS_Orani
    HDS_Orani
    HE_Hata_Puani
    HYS_Hata_Puani
    HDS_Hata_Puani
    Y
    HDK
    Hedef_Yanitlama_Suresi
    Hedef_Duzeltme_Suresi
    HE_Sinif
    Alan_Tipi
        Windeskfm_Mym_Kodu

  }
  analytical_Dashboard_Category_Protocol_aggregate(where: $analyticalDashboardCategoryProtocolAggregateWhere2) {
    aggregate {
      count
    }
  }
}
`;