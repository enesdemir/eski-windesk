import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Talep_Veri_SetiDocument = gql`
    query Analytical_Talep_Veri_Seti($limit: Int, $offset: Int, $orderBy: [analytical_Talep_Veri_Seti_order_by!], $where: analytical_Talep_Veri_Seti_bool_exp, $analyticalTalepVeriSetiAggregateLimit2: Int, $analyticalTalepVeriSetiAggregateOffset2: Int, $analyticalTalepVeriSetiAggregateOrderBy2: [analytical_Talep_Veri_Seti_order_by!], $analyticalTalepVeriSetiAggregateWhere2: analytical_Talep_Veri_Seti_bool_exp) @api(name: generalHasura) {
  analytical_Talep_Veri_Seti(
    limit: $limit
    offset: $offset
    order_by: $orderBy
    where: $where
  ) {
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

/**
 * __useAnalytical_Talep_Veri_SetiQuery__
 *
 * To run a query within a React component, call `useAnalytical_Talep_Veri_SetiQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Talep_Veri_SetiQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Talep_Veri_SetiQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analyticalTalepVeriSetiAggregateLimit2: // value for 'analyticalTalepVeriSetiAggregateLimit2'
 *      analyticalTalepVeriSetiAggregateOffset2: // value for 'analyticalTalepVeriSetiAggregateOffset2'
 *      analyticalTalepVeriSetiAggregateOrderBy2: // value for 'analyticalTalepVeriSetiAggregateOrderBy2'
 *      analyticalTalepVeriSetiAggregateWhere2: // value for 'analyticalTalepVeriSetiAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Talep_Veri_SetiQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Talep_Veri_SetiQuery, Types.Analytical_Talep_Veri_SetiQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Talep_Veri_SetiQuery, Types.Analytical_Talep_Veri_SetiQueryVariables>(Analytical_Talep_Veri_SetiDocument, options);
      }
export function useAnalytical_Talep_Veri_SetiLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Talep_Veri_SetiQuery, Types.Analytical_Talep_Veri_SetiQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Talep_Veri_SetiQuery, Types.Analytical_Talep_Veri_SetiQueryVariables>(Analytical_Talep_Veri_SetiDocument, options);
        }
export type Analytical_Talep_Veri_SetiQueryHookResult = ReturnType<typeof useAnalytical_Talep_Veri_SetiQuery>;
export type Analytical_Talep_Veri_SetiLazyQueryHookResult = ReturnType<typeof useAnalytical_Talep_Veri_SetiLazyQuery>;
export type Analytical_Talep_Veri_SetiQueryResult = Apollo.QueryResult<Types.Analytical_Talep_Veri_SetiQuery, Types.Analytical_Talep_Veri_SetiQueryVariables>;