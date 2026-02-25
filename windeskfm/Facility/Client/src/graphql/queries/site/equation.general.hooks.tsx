import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EquationsDocument = gql`
    query Equations($where: EquationWhere, $options: EquationOptions) @api(name: generalSite) {
  equations(where: $where, options: $options) {
    uid
    createdAt
    updatedAt
    name
    equation
    isDeleted
    isCanceled
    isActive
    minMaxMap
    tanent
    formulaType
  }
}
    `;

/**
 * __useEquationsQuery__
 *
 * To run a query within a React component, call `useEquationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useEquationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEquationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useEquationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.EquationsQuery, Types.EquationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EquationsQuery, Types.EquationsQueryVariables>(EquationsDocument, options);
      }
export function useEquationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EquationsQuery, Types.EquationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EquationsQuery, Types.EquationsQueryVariables>(EquationsDocument, options);
        }
export type EquationsQueryHookResult = ReturnType<typeof useEquationsQuery>;
export type EquationsLazyQueryHookResult = ReturnType<typeof useEquationsLazyQuery>;
export type EquationsQueryResult = Apollo.QueryResult<Types.EquationsQuery, Types.EquationsQueryVariables>;