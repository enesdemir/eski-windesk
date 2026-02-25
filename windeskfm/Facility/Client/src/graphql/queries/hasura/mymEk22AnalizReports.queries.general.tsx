import gql from "graphql-tag";

export const MYM_EK22_ANALIZ_REPORTS = gql`
  query Analytical_MYM_Ek22_Analiz(
    $limit: Int
    $offset: Int
    $orderBy: [analytical_MYM_Ek22_Analiz_order_by!]
    $where: analytical_MYM_Ek22_Analiz_bool_exp
    $analyticalMymEk22AnalizAggregateLimit2: Int
    $analyticalMymEk22AnalizAggregateOffset2: Int
    $analyticalMymEk22AnalizAggregateOrderBy2: [analytical_MYM_Ek22_Analiz_order_by!]
    $analyticalMymEk22AnalizAggregateWhere2: analytical_MYM_Ek22_Analiz_bool_exp
  ) @api(name: generalHasura) {
    analytical_MYM_Ek22_Analiz(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Aciklama
      Bildiren_Kisi
      Bildiren_Kisi_Pid
      Bina
      Blok
      Cozen_Kullanici
      Cozen_Kullanici_Kodu
      Cozulme_Tarihi
      Durum
      Duzeltme_Periyodu
      Envanter_Adi
      Envanter_RFID
      Gerceklesen_Duzeltme_Suresi
      Gerceklesen_Yanitlama_Suresi
      HDS
      HYS
      Hata_Puani
      Hedef_Duzeltme_Suresi
      Hedef_Duzeltme_Zamani
      Hedef_Yanitlama_Suresi
      Hedef_Yanitlama_Zamani
      Hizmet
      Hizmet_Kodu
      Itiraz_Tarihi
      Kat
      Kategori_Protokolu
      Kaynak
      Kesinti_Orani
      Kesinti_Turu
      Kok_Neden
      Kok_Neden_Aciklamasi
      Konu
      Mahal_Adi
      Mahal_Kodu
      Mahal_Sinifi
      Okutulan_Mahal_Kodu
      Olay
      Olay_Code
      Olusturan_Kisi
      Olusturma_Zamani
      Onay_Verilen_Tarih
      Onem_Derecesi
      Performans_Parametresi
      Randevu_Durumu
      Randevu_Zamani
      Talep_Edilen_Ek_Sure
      Talep_Edilen_Onayli_Sure
      Talep_No
      Task_Id
      Toplam_Sure
      Yanitlama_Periyodu
      Yanitlama_Tarihi
    }
    analytical_MYM_Ek22_Analiz_aggregate(
      limit: $analyticalMymEk22AnalizAggregateLimit2
      offset: $analyticalMymEk22AnalizAggregateOffset2
      order_by: $analyticalMymEk22AnalizAggregateOrderBy2
      where: $analyticalMymEk22AnalizAggregateWhere2
    ) {
      aggregate {
        count
      }
    }
  }
`;
