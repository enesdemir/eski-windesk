import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmployeeCategoriesDocument = gql`
    query EmployeeCategories($where: EmployeeCategoryWhere) @api(name: generalUser) {
  employeeCategories(where: $where) {
    key
    name
    uid
    code
    language
    defaultRoles
  }
}
    `;

/**
 * __useEmployeeCategoriesQuery__
 *
 * To run a query within a React component, call `useEmployeeCategoriesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeeCategoriesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeeCategoriesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useEmployeeCategoriesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeeCategoriesQuery, Types.EmployeeCategoriesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeeCategoriesQuery, Types.EmployeeCategoriesQueryVariables>(EmployeeCategoriesDocument, options);
      }
export function useEmployeeCategoriesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeeCategoriesQuery, Types.EmployeeCategoriesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeeCategoriesQuery, Types.EmployeeCategoriesQueryVariables>(EmployeeCategoriesDocument, options);
        }
export type EmployeeCategoriesQueryHookResult = ReturnType<typeof useEmployeeCategoriesQuery>;
export type EmployeeCategoriesLazyQueryHookResult = ReturnType<typeof useEmployeeCategoriesLazyQuery>;
export type EmployeeCategoriesQueryResult = Apollo.QueryResult<Types.EmployeeCategoriesQuery, Types.EmployeeCategoriesQueryVariables>;