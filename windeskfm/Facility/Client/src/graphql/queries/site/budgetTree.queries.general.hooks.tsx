import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const BudgetTreesDocument = gql`
    query BudgetTrees($where: BudgetTreeWhere, $options: BudgetTreeOptions) @api(name: generalSite) {
  budgetTrees(where: $where, options: $options) {
    name
    autoCode
    typeNo
    typeName
    uid
    BudgetMain {
      name
      autoCode
      category
      uid
      BudgetSub {
        uid
        autoCode
        formCode
        category
        name
      }
    }
  }
}
    `;

/**
 * __useBudgetTreesQuery__
 *
 * To run a query within a React component, call `useBudgetTreesQuery` and pass it any options that fit your needs.
 * When your component renders, `useBudgetTreesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBudgetTreesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useBudgetTreesQuery(baseOptions?: Apollo.QueryHookOptions<Types.BudgetTreesQuery, Types.BudgetTreesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.BudgetTreesQuery, Types.BudgetTreesQueryVariables>(BudgetTreesDocument, options);
      }
export function useBudgetTreesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.BudgetTreesQuery, Types.BudgetTreesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.BudgetTreesQuery, Types.BudgetTreesQueryVariables>(BudgetTreesDocument, options);
        }
export type BudgetTreesQueryHookResult = ReturnType<typeof useBudgetTreesQuery>;
export type BudgetTreesLazyQueryHookResult = ReturnType<typeof useBudgetTreesLazyQuery>;
export type BudgetTreesQueryResult = Apollo.QueryResult<Types.BudgetTreesQuery, Types.BudgetTreesQueryVariables>;