import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_Gozlem2Document = gql`
    query Analytical_SLA_Gozlem2($where: analytical_SLA_Gozlem2_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_SLA_Gozlem2(where: $where, limit: $limit, offset: $offset) {
    Durum
    Duzeltme_Alarmi
    Hedef_Duzeltme_Suresi
    Kalan_Duzeltme_Suresi
    Kok_Neden_Aciklamasi
    Mahal_Adi
    Mahal_Kodu
    Olusturan_Kisi
    Olusturma_Zamani
    Service
    Subject
    Talep_No
    Topic
    Type
  }
  analytical_SLA_Gozlem2_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Sla_Gozlem2Query__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Gozlem2Query` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Gozlem2Query` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Gozlem2Query({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Sla_Gozlem2Query(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Gozlem2Query, Types.Analytical_Sla_Gozlem2QueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Gozlem2Query, Types.Analytical_Sla_Gozlem2QueryVariables>(Analytical_Sla_Gozlem2Document, options);
      }
export function useAnalytical_Sla_Gozlem2LazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Gozlem2Query, Types.Analytical_Sla_Gozlem2QueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Gozlem2Query, Types.Analytical_Sla_Gozlem2QueryVariables>(Analytical_Sla_Gozlem2Document, options);
        }
export type Analytical_Sla_Gozlem2QueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem2Query>;
export type Analytical_Sla_Gozlem2LazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Gozlem2LazyQuery>;
export type Analytical_Sla_Gozlem2QueryResult = Apollo.QueryResult<Types.Analytical_Sla_Gozlem2Query, Types.Analytical_Sla_Gozlem2QueryVariables>;