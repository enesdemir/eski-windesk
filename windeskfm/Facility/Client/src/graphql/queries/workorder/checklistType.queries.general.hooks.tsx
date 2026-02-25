import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CheckListTypeDocument = gql`
    query CheckListType($where: CheckListTypeWhere) @api(name: generalWorkspace) {
  checkListTypes(where: $where) {
    name
    code
    key
  }
}
    `;

/**
 * __useCheckListTypeQuery__
 *
 * To run a query within a React component, call `useCheckListTypeQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListTypeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListTypeQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckListTypeQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListTypeQuery, Types.CheckListTypeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListTypeQuery, Types.CheckListTypeQueryVariables>(CheckListTypeDocument, options);
      }
export function useCheckListTypeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListTypeQuery, Types.CheckListTypeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListTypeQuery, Types.CheckListTypeQueryVariables>(CheckListTypeDocument, options);
        }
export type CheckListTypeQueryHookResult = ReturnType<typeof useCheckListTypeQuery>;
export type CheckListTypeLazyQueryHookResult = ReturnType<typeof useCheckListTypeLazyQuery>;
export type CheckListTypeQueryResult = Apollo.QueryResult<Types.CheckListTypeQuery, Types.CheckListTypeQueryVariables>;