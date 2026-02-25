import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmployeesGuideDocument = gql`
    query EmployeesGuide($where: EmployeeWhere, $options: EmployeeOptions) @api(name: generalEmployee) {
  employees(where: $where, options: $options) {
    name
    isDeleted
    pid
    employeeCategoryStr
    firstName
    lastName
    email
    company
    department
    jobTitle
    tag
    phone
    isActive
    uid
    tckn
    statuOfEmployee {
      name
      code
      description
      tag
    }
  }
}
    `;

/**
 * __useEmployeesGuideQuery__
 *
 * To run a query within a React component, call `useEmployeesGuideQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeesGuideQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeesGuideQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useEmployeesGuideQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeesGuideQuery, Types.EmployeesGuideQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeesGuideQuery, Types.EmployeesGuideQueryVariables>(EmployeesGuideDocument, options);
      }
export function useEmployeesGuideLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeesGuideQuery, Types.EmployeesGuideQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeesGuideQuery, Types.EmployeesGuideQueryVariables>(EmployeesGuideDocument, options);
        }
export type EmployeesGuideQueryHookResult = ReturnType<typeof useEmployeesGuideQuery>;
export type EmployeesGuideLazyQueryHookResult = ReturnType<typeof useEmployeesGuideLazyQuery>;
export type EmployeesGuideQueryResult = Apollo.QueryResult<Types.EmployeesGuideQuery, Types.EmployeesGuideQueryVariables>;