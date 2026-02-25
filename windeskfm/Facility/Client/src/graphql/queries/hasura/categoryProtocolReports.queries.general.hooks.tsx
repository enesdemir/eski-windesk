import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Dashboard_Category_ProtocolDocument = gql`
    query Analytical_Dashboard_Category_Protocol($limit: Int, $offset: Int, $where: analytical_Dashboard_Category_Protocol_bool_exp, $analyticalDashboardCategoryProtocolAggregateWhere2: analytical_Dashboard_Category_Protocol_bool_exp) @api(name: generalHasura) {
  analytical_Dashboard_Category_Protocol(
    limit: $limit
    offset: $offset
    where: $where
  ) {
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
  analytical_Dashboard_Category_Protocol_aggregate(
    where: $analyticalDashboardCategoryProtocolAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Dashboard_Category_ProtocolQuery__
 *
 * To run a query within a React component, call `useAnalytical_Dashboard_Category_ProtocolQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Dashboard_Category_ProtocolQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Dashboard_Category_ProtocolQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      where: // value for 'where'
 *      analyticalDashboardCategoryProtocolAggregateWhere2: // value for 'analyticalDashboardCategoryProtocolAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Dashboard_Category_ProtocolQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Dashboard_Category_ProtocolQuery, Types.Analytical_Dashboard_Category_ProtocolQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Dashboard_Category_ProtocolQuery, Types.Analytical_Dashboard_Category_ProtocolQueryVariables>(Analytical_Dashboard_Category_ProtocolDocument, options);
      }
export function useAnalytical_Dashboard_Category_ProtocolLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Dashboard_Category_ProtocolQuery, Types.Analytical_Dashboard_Category_ProtocolQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Dashboard_Category_ProtocolQuery, Types.Analytical_Dashboard_Category_ProtocolQueryVariables>(Analytical_Dashboard_Category_ProtocolDocument, options);
        }
export type Analytical_Dashboard_Category_ProtocolQueryHookResult = ReturnType<typeof useAnalytical_Dashboard_Category_ProtocolQuery>;
export type Analytical_Dashboard_Category_ProtocolLazyQueryHookResult = ReturnType<typeof useAnalytical_Dashboard_Category_ProtocolLazyQuery>;
export type Analytical_Dashboard_Category_ProtocolQueryResult = Apollo.QueryResult<Types.Analytical_Dashboard_Category_ProtocolQuery, Types.Analytical_Dashboard_Category_ProtocolQueryVariables>;