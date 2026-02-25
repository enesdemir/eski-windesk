import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const RequestTypesDocument = gql`
    query RequestTypes($where: RequestTypeWhere, $options: RequestTypeOptions) @api(name: generalWorkspace) {
  requestTypes(where: $where, options: $options) {
    name
    code
    description
    id
    isDeleted
    labels
    owner
  }
}
    `;

/**
 * __useRequestTypesQuery__
 *
 * To run a query within a React component, call `useRequestTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useRequestTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useRequestTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useRequestTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.RequestTypesQuery, Types.RequestTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.RequestTypesQuery, Types.RequestTypesQueryVariables>(RequestTypesDocument, options);
      }
export function useRequestTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.RequestTypesQuery, Types.RequestTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.RequestTypesQuery, Types.RequestTypesQueryVariables>(RequestTypesDocument, options);
        }
export type RequestTypesQueryHookResult = ReturnType<typeof useRequestTypesQuery>;
export type RequestTypesLazyQueryHookResult = ReturnType<typeof useRequestTypesLazyQuery>;
export type RequestTypesQueryResult = Apollo.QueryResult<Types.RequestTypesQuery, Types.RequestTypesQueryVariables>;