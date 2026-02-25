import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const TaskTypesDataDocument = gql`
    query TaskTypesData($where: TaskTypeWhere, $childsWhere2: TaskTypePropertyWhere) @api(name: generalWorkspace) {
  taskTypes(where: $where) {
    name
    id
    childs(where: $childsWhere2) {
      name
      id
      variableName
    }
  }
}
    `;

/**
 * __useTaskTypesDataQuery__
 *
 * To run a query within a React component, call `useTaskTypesDataQuery` and pass it any options that fit your needs.
 * When your component renders, `useTaskTypesDataQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTaskTypesDataQuery({
 *   variables: {
 *      where: // value for 'where'
 *      childsWhere2: // value for 'childsWhere2'
 *   },
 * });
 */
export function useTaskTypesDataQuery(baseOptions?: Apollo.QueryHookOptions<Types.TaskTypesDataQuery, Types.TaskTypesDataQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TaskTypesDataQuery, Types.TaskTypesDataQueryVariables>(TaskTypesDataDocument, options);
      }
export function useTaskTypesDataLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TaskTypesDataQuery, Types.TaskTypesDataQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TaskTypesDataQuery, Types.TaskTypesDataQueryVariables>(TaskTypesDataDocument, options);
        }
export type TaskTypesDataQueryHookResult = ReturnType<typeof useTaskTypesDataQuery>;
export type TaskTypesDataLazyQueryHookResult = ReturnType<typeof useTaskTypesDataLazyQuery>;
export type TaskTypesDataQueryResult = Apollo.QueryResult<Types.TaskTypesDataQuery, Types.TaskTypesDataQueryVariables>;