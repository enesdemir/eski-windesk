import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Cezali_TaleplerDocument = gql`
    query Analytical_Cezali_Talepler($limit: Int, $offset: Int, $orderBy: [analytical_Cezali_Talepler_order_by!], $where: analytical_Cezali_Talepler_bool_exp, $analyticalCezaliTaleplerAggregateLimit2: Int, $analyticalCezaliTaleplerAggregateOffset2: Int, $analyticalCezaliTaleplerAggregateOrderBy2: [analytical_Cezali_Talepler_order_by!], $analyticalCezaliTaleplerAggregateWhere2: analytical_Cezali_Talepler_bool_exp) @api(name: generalHasura) {
  analytical_Cezali_Talepler(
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

/**
 * __useAnalytical_Cezali_TaleplerQuery__
 *
 * To run a query within a React component, call `useAnalytical_Cezali_TaleplerQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Cezali_TaleplerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Cezali_TaleplerQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analyticalCezaliTaleplerAggregateLimit2: // value for 'analyticalCezaliTaleplerAggregateLimit2'
 *      analyticalCezaliTaleplerAggregateOffset2: // value for 'analyticalCezaliTaleplerAggregateOffset2'
 *      analyticalCezaliTaleplerAggregateOrderBy2: // value for 'analyticalCezaliTaleplerAggregateOrderBy2'
 *      analyticalCezaliTaleplerAggregateWhere2: // value for 'analyticalCezaliTaleplerAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Cezali_TaleplerQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Cezali_TaleplerQuery, Types.Analytical_Cezali_TaleplerQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Cezali_TaleplerQuery, Types.Analytical_Cezali_TaleplerQueryVariables>(Analytical_Cezali_TaleplerDocument, options);
      }
export function useAnalytical_Cezali_TaleplerLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Cezali_TaleplerQuery, Types.Analytical_Cezali_TaleplerQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Cezali_TaleplerQuery, Types.Analytical_Cezali_TaleplerQueryVariables>(Analytical_Cezali_TaleplerDocument, options);
        }
export type Analytical_Cezali_TaleplerQueryHookResult = ReturnType<typeof useAnalytical_Cezali_TaleplerQuery>;
export type Analytical_Cezali_TaleplerLazyQueryHookResult = ReturnType<typeof useAnalytical_Cezali_TaleplerLazyQuery>;
export type Analytical_Cezali_TaleplerQueryResult = Apollo.QueryResult<Types.Analytical_Cezali_TaleplerQuery, Types.Analytical_Cezali_TaleplerQueryVariables>;