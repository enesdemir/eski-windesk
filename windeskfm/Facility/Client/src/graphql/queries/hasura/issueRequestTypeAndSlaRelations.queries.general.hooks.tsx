import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_IssueRequestDocument = gql`
    query Analytical_Sla_IssueRequest($limit: Int, $offset: Int, $orderBy: [analytical_Sla_IssueRequest_order_by!], $where: analytical_Sla_IssueRequest_bool_exp) @api(name: generalHasura) {
  analytical_Sla_IssueRequest(
    limit: $limit
    offset: $offset
    order_by: $orderBy
    where: $where
  ) {
    Hizmet_Konusu
    Hizmet_Konusu_Id
    Hizmet_Konusu_Kodu
    Ilgili_Servis
    Ilgili_Servis_Id
    Ilgili_Servis_Kodu
    Olay
    Olay_Id
    Olay_Key
    Olay_Kodu
    Olay_Tag
    Olay_Description
  }
}
    `;

/**
 * __useAnalytical_Sla_IssueRequestQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_IssueRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_IssueRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_IssueRequestQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_Sla_IssueRequestQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_IssueRequestQuery, Types.Analytical_Sla_IssueRequestQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_IssueRequestQuery, Types.Analytical_Sla_IssueRequestQueryVariables>(Analytical_Sla_IssueRequestDocument, options);
      }
export function useAnalytical_Sla_IssueRequestLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_IssueRequestQuery, Types.Analytical_Sla_IssueRequestQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_IssueRequestQuery, Types.Analytical_Sla_IssueRequestQueryVariables>(Analytical_Sla_IssueRequestDocument, options);
        }
export type Analytical_Sla_IssueRequestQueryHookResult = ReturnType<typeof useAnalytical_Sla_IssueRequestQuery>;
export type Analytical_Sla_IssueRequestLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_IssueRequestLazyQuery>;
export type Analytical_Sla_IssueRequestQueryResult = Apollo.QueryResult<Types.Analytical_Sla_IssueRequestQuery, Types.Analytical_Sla_IssueRequestQueryVariables>;