import gql from "graphql-tag";

export const REQUEST_DATA_REPORTS = gql`
  query Analytical_Talep_Veri_Seti(
    $limit: Int
    $offset: Int
    $orderBy: [analytical_Talep_Veri_Seti_order_by!]
    $where: analytical_Talep_Veri_Seti_bool_exp
    $analyticalTalepVeriSetiAggregateLimit2: Int
    $analyticalTalepVeriSetiAggregateOffset2: Int
    $analyticalTalepVeriSetiAggregateOrderBy2: [analytical_Talep_Veri_Seti_order_by!]
    $analyticalTalepVeriSetiAggregateWhere2: analytical_Talep_Veri_Seti_bool_exp
  ) @api(name: generalHasura) {
    analytical_Talep_Veri_Seti(limit: $limit, offset: $offset, order_by: $orderBy, where: $where) {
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
    Olay_Code

      
    }
    analytical_Talep_Veri_Seti_aggregate(
      limit: $analyticalTalepVeriSetiAggregateLimit2
      offset: $analyticalTalepVeriSetiAggregateOffset2
      order_by: $analyticalTalepVeriSetiAggregateOrderBy2
      where: $analyticalTalepVeriSetiAggregateWhere2
    ) {
      aggregate {
        count
      }
    }
  }
`;
