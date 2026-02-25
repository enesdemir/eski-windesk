import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Mym_Ek22_AnalizDocument = gql`
    query Analytical_MYM_Ek22_Analiz($limit: Int, $offset: Int, $orderBy: [analytical_MYM_Ek22_Analiz_order_by!], $where: analytical_MYM_Ek22_Analiz_bool_exp, $analyticalMymEk22AnalizAggregateLimit2: Int, $analyticalMymEk22AnalizAggregateOffset2: Int, $analyticalMymEk22AnalizAggregateOrderBy2: [analytical_MYM_Ek22_Analiz_order_by!], $analyticalMymEk22AnalizAggregateWhere2: analytical_MYM_Ek22_Analiz_bool_exp) @api(name: generalHasura) {
  analytical_MYM_Ek22_Analiz(
    where: $where
    limit: $limit
    offset: $offset
    order_by: $orderBy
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

/**
 * __useAnalytical_Mym_Ek22_AnalizQuery__
 *
 * To run a query within a React component, call `useAnalytical_Mym_Ek22_AnalizQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Mym_Ek22_AnalizQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Mym_Ek22_AnalizQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analyticalMymEk22AnalizAggregateLimit2: // value for 'analyticalMymEk22AnalizAggregateLimit2'
 *      analyticalMymEk22AnalizAggregateOffset2: // value for 'analyticalMymEk22AnalizAggregateOffset2'
 *      analyticalMymEk22AnalizAggregateOrderBy2: // value for 'analyticalMymEk22AnalizAggregateOrderBy2'
 *      analyticalMymEk22AnalizAggregateWhere2: // value for 'analyticalMymEk22AnalizAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Mym_Ek22_AnalizQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Mym_Ek22_AnalizQuery, Types.Analytical_Mym_Ek22_AnalizQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Mym_Ek22_AnalizQuery, Types.Analytical_Mym_Ek22_AnalizQueryVariables>(Analytical_Mym_Ek22_AnalizDocument, options);
      }
export function useAnalytical_Mym_Ek22_AnalizLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Mym_Ek22_AnalizQuery, Types.Analytical_Mym_Ek22_AnalizQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Mym_Ek22_AnalizQuery, Types.Analytical_Mym_Ek22_AnalizQueryVariables>(Analytical_Mym_Ek22_AnalizDocument, options);
        }
export type Analytical_Mym_Ek22_AnalizQueryHookResult = ReturnType<typeof useAnalytical_Mym_Ek22_AnalizQuery>;
export type Analytical_Mym_Ek22_AnalizLazyQueryHookResult = ReturnType<typeof useAnalytical_Mym_Ek22_AnalizLazyQuery>;
export type Analytical_Mym_Ek22_AnalizQueryResult = Apollo.QueryResult<Types.Analytical_Mym_Ek22_AnalizQuery, Types.Analytical_Mym_Ek22_AnalizQueryVariables>;