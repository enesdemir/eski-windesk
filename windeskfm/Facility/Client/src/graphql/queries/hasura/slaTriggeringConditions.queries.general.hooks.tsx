import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_Tetikleme_KosullariDocument = gql`
    query Analytical_Sla_Tetikleme_Kosullari($where: analytical_Sla_Tetikleme_Kosullari_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Tetikleme_Kosullari(
    where: $where
    limit: $limit
    offset: $offset
  ) {
    Hizmet
    Olay
    Olay_Kodu
    SLA
    Servis
  }
  analytical_Sla_Tetikleme_Kosullari_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Sla_Tetikleme_KosullariQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Tetikleme_KosullariQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Tetikleme_KosullariQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Tetikleme_KosullariQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Sla_Tetikleme_KosullariQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Tetikleme_KosullariQuery, Types.Analytical_Sla_Tetikleme_KosullariQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Tetikleme_KosullariQuery, Types.Analytical_Sla_Tetikleme_KosullariQueryVariables>(Analytical_Sla_Tetikleme_KosullariDocument, options);
      }
export function useAnalytical_Sla_Tetikleme_KosullariLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Tetikleme_KosullariQuery, Types.Analytical_Sla_Tetikleme_KosullariQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Tetikleme_KosullariQuery, Types.Analytical_Sla_Tetikleme_KosullariQueryVariables>(Analytical_Sla_Tetikleme_KosullariDocument, options);
        }
export type Analytical_Sla_Tetikleme_KosullariQueryHookResult = ReturnType<typeof useAnalytical_Sla_Tetikleme_KosullariQuery>;
export type Analytical_Sla_Tetikleme_KosullariLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Tetikleme_KosullariLazyQuery>;
export type Analytical_Sla_Tetikleme_KosullariQueryResult = Apollo.QueryResult<Types.Analytical_Sla_Tetikleme_KosullariQuery, Types.Analytical_Sla_Tetikleme_KosullariQueryVariables>;