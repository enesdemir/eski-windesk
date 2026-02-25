import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const DebtsDocument = gql`
    query Debts($where: DebtWhere, $periodWhere2: PeriodWhere, $spaceWhere2: VirtualSpaceWhere) @api(name: generalSite) {
  debts(where: $where) {
    amount
    uid
    dueDate
    createdAt
    isDeleted
    Period(where: $periodWhere2) {
      name
      uid
      subNo
      startDate
      space(where: $spaceWhere2) {
        name
        uid
        Site {
          name
          uid
        }
      }
    }
  }
}
    `;

/**
 * __useDebtsQuery__
 *
 * To run a query within a React component, call `useDebtsQuery` and pass it any options that fit your needs.
 * When your component renders, `useDebtsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDebtsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      periodWhere2: // value for 'periodWhere2'
 *      spaceWhere2: // value for 'spaceWhere2'
 *   },
 * });
 */
export function useDebtsQuery(baseOptions?: Apollo.QueryHookOptions<Types.DebtsQuery, Types.DebtsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.DebtsQuery, Types.DebtsQueryVariables>(DebtsDocument, options);
      }
export function useDebtsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.DebtsQuery, Types.DebtsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.DebtsQuery, Types.DebtsQueryVariables>(DebtsDocument, options);
        }
export type DebtsQueryHookResult = ReturnType<typeof useDebtsQuery>;
export type DebtsLazyQueryHookResult = ReturnType<typeof useDebtsLazyQuery>;
export type DebtsQueryResult = Apollo.QueryResult<Types.DebtsQuery, Types.DebtsQueryVariables>;