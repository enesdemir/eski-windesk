import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_GozlemDocument = gql`
    query Analytical_SLA_Gozlem($where: analytical_SLA_Gozlem_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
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

/**
 * __useAnalytical_Sla_GozlemQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_GozlemQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_GozlemQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_GozlemQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Sla_GozlemQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_GozlemQuery, Types.Analytical_Sla_GozlemQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_GozlemQuery, Types.Analytical_Sla_GozlemQueryVariables>(Analytical_Sla_GozlemDocument, options);
      }
export function useAnalytical_Sla_GozlemLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_GozlemQuery, Types.Analytical_Sla_GozlemQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_GozlemQuery, Types.Analytical_Sla_GozlemQueryVariables>(Analytical_Sla_GozlemDocument, options);
        }
export type Analytical_Sla_GozlemQueryHookResult = ReturnType<typeof useAnalytical_Sla_GozlemQuery>;
export type Analytical_Sla_GozlemLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_GozlemLazyQuery>;
export type Analytical_Sla_GozlemQueryResult = Apollo.QueryResult<Types.Analytical_Sla_GozlemQuery, Types.Analytical_Sla_GozlemQueryVariables>;
export const Analytical_Sla_Gozlem_StatusCountsDocument = gql`
    query Analytical_SLA_Gozlem_StatusCounts($zamaniVarWhere: analytical_SLA_Gozlem_bool_exp, $kritikWhere: analytical_SLA_Gozlem_bool_exp, $zamaniGecmisWhere: analytical_SLA_Gozlem_bool_exp, $beklemedeWhere: analytical_SLA_Gozlem_bool_exp, $yanitlamaSurecindeWhere: analytical_SLA_Gozlem_bool_exp) @api(name: generalHasura) {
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
  yanitlamaSurecinde: analytical_SLA_Gozlem_aggregate(
    where: $yanitlamaSurecindeWhere
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Sla_Gozlem_StatusCountsQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Gozlem_StatusCountsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Gozlem_StatusCountsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Gozlem_StatusCountsQuery({
 *   variables: {
 *      zamaniVarWhere: // value for 'zamaniVarWhere'
 *      kritikWhere: // value for 'kritikWhere'
 *      zamaniGecmisWhere: // value for 'zamaniGecmisWhere'
 *      beklemedeWhere: // value for 'beklemedeWhere'
 *      yanitlamaSurecindeWhere: // value for 'yanitlamaSurecindeWhere'
 *   },
 * });
 */
export function useAnalytical_Sla_Gozlem_StatusCountsQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Gozlem_StatusCountsQuery, Types.Analytical_Sla_Gozlem_StatusCountsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Gozlem_StatusCountsQuery, Types.Analytical_Sla_Gozlem_StatusCountsQueryVariables>(Analytical_Sla_Gozlem_StatusCountsDocument, options);
      }
export function useAnalytical_Sla_Gozlem_StatusCountsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Gozlem_StatusCountsQuery, Types.Analytical_Sla_Gozlem_StatusCountsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Gozlem_StatusCountsQuery, Types.Analytical_Sla_Gozlem_StatusCountsQueryVariables>(Analytical_Sla_Gozlem_StatusCountsDocument, options);
        }
export type Analytical_Sla_Gozlem_StatusCountsQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_StatusCountsQuery>;
export type Analytical_Sla_Gozlem_StatusCountsLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_StatusCountsLazyQuery>;
export type Analytical_Sla_Gozlem_StatusCountsQueryResult = Apollo.QueryResult<Types.Analytical_Sla_Gozlem_StatusCountsQuery, Types.Analytical_Sla_Gozlem_StatusCountsQueryVariables>;
export const Analytical_Sla_Gozlem_Distinct_DurumDocument = gql`
    query Analytical_SLA_Gozlem_Distinct_Durum($where: analytical_SLA_Gozlem_bool_exp, $orderBy: [analytical_SLA_Gozlem_order_by!]) @api(name: generalHasura) {
  analytical_SLA_Gozlem(where: $where, order_by: $orderBy) {
    Durum
  }
}
    `;

/**
 * __useAnalytical_Sla_Gozlem_Distinct_DurumQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Gozlem_Distinct_DurumQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Gozlem_Distinct_DurumQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Gozlem_Distinct_DurumQuery({
 *   variables: {
 *      where: // value for 'where'
 *      orderBy: // value for 'orderBy'
 *   },
 * });
 */
export function useAnalytical_Sla_Gozlem_Distinct_DurumQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Gozlem_Distinct_DurumQuery, Types.Analytical_Sla_Gozlem_Distinct_DurumQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Gozlem_Distinct_DurumQuery, Types.Analytical_Sla_Gozlem_Distinct_DurumQueryVariables>(Analytical_Sla_Gozlem_Distinct_DurumDocument, options);
      }
export function useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Gozlem_Distinct_DurumQuery, Types.Analytical_Sla_Gozlem_Distinct_DurumQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Gozlem_Distinct_DurumQuery, Types.Analytical_Sla_Gozlem_Distinct_DurumQueryVariables>(Analytical_Sla_Gozlem_Distinct_DurumDocument, options);
        }
export type Analytical_Sla_Gozlem_Distinct_DurumQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_Distinct_DurumQuery>;
export type Analytical_Sla_Gozlem_Distinct_DurumLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_Distinct_DurumLazyQuery>;
export type Analytical_Sla_Gozlem_Distinct_DurumQueryResult = Apollo.QueryResult<Types.Analytical_Sla_Gozlem_Distinct_DurumQuery, Types.Analytical_Sla_Gozlem_Distinct_DurumQueryVariables>;
export const Analytical_Sla_Gozlem_Distinct_ServisDocument = gql`
    query Analytical_SLA_Gozlem_Distinct_Servis($where: analytical_SLA_Gozlem_bool_exp, $orderBy: [analytical_SLA_Gozlem_order_by!]) @api(name: generalHasura) {
  analytical_SLA_Gozlem(where: $where, order_by: $orderBy) {
    Servis
  }
}
    `;

/**
 * __useAnalytical_Sla_Gozlem_Distinct_ServisQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Gozlem_Distinct_ServisQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Gozlem_Distinct_ServisQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Gozlem_Distinct_ServisQuery({
 *   variables: {
 *      where: // value for 'where'
 *      orderBy: // value for 'orderBy'
 *   },
 * });
 */
export function useAnalytical_Sla_Gozlem_Distinct_ServisQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Gozlem_Distinct_ServisQuery, Types.Analytical_Sla_Gozlem_Distinct_ServisQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Gozlem_Distinct_ServisQuery, Types.Analytical_Sla_Gozlem_Distinct_ServisQueryVariables>(Analytical_Sla_Gozlem_Distinct_ServisDocument, options);
      }
export function useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Gozlem_Distinct_ServisQuery, Types.Analytical_Sla_Gozlem_Distinct_ServisQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Gozlem_Distinct_ServisQuery, Types.Analytical_Sla_Gozlem_Distinct_ServisQueryVariables>(Analytical_Sla_Gozlem_Distinct_ServisDocument, options);
        }
export type Analytical_Sla_Gozlem_Distinct_ServisQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_Distinct_ServisQuery>;
export type Analytical_Sla_Gozlem_Distinct_ServisLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem_Distinct_ServisLazyQuery>;
export type Analytical_Sla_Gozlem_Distinct_ServisQueryResult = Apollo.QueryResult<Types.Analytical_Sla_Gozlem_Distinct_ServisQuery, Types.Analytical_Sla_Gozlem_Distinct_ServisQueryVariables>;