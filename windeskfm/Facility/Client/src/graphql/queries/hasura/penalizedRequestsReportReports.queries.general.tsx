import gql from "graphql-tag";

export const PENALIZED_REQUESTS_REPORT_REPORTS = gql`
  query Analytical_Cezali_Talepler(
    $limit: Int
    $offset: Int
    $orderBy: [analytical_Cezali_Talepler_order_by!]
    $where: analytical_Cezali_Talepler_bool_exp
    $analyticalCezaliTaleplerAggregateLimit2: Int
    $analyticalCezaliTaleplerAggregateOffset2: Int
    $analyticalCezaliTaleplerAggregateOrderBy2: [analytical_Cezali_Talepler_order_by!]
    $analyticalCezaliTaleplerAggregateWhere2: analytical_Cezali_Talepler_bool_exp
  ) @api(name: generalHasura) {
    analytical_Cezali_Talepler(limit: $limit, offset: $offset, order_by: $orderBy, where: $where) {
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
      Kesinlesen_Ceza_Tutari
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
    analytical_Cezali_Talepler_aggregate(
      limit: $analyticalCezaliTaleplerAggregateLimit2
      offset: $analyticalCezaliTaleplerAggregateOffset2
      order_by: $analyticalCezaliTaleplerAggregateOrderBy2
      where: $analyticalCezaliTaleplerAggregateWhere2
    ) {
      aggregate {
        count
      }
    }
  }
`;