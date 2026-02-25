import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmployeeCompaniesDocument = gql`
    query EmployeeCompanies($where: CompanyWhere) @api(name: generalEmployee) {
  companies(where: $where) {
    uid
    name
    isDeleted
    Logo {
      url
      uid
    }
  }
}
    `;

/**
 * __useEmployeeCompaniesQuery__
 *
 * To run a query within a React component, call `useEmployeeCompaniesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeeCompaniesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeeCompaniesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useEmployeeCompaniesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeeCompaniesQuery, Types.EmployeeCompaniesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeeCompaniesQuery, Types.EmployeeCompaniesQueryVariables>(EmployeeCompaniesDocument, options);
      }
export function useEmployeeCompaniesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeeCompaniesQuery, Types.EmployeeCompaniesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeeCompaniesQuery, Types.EmployeeCompaniesQueryVariables>(EmployeeCompaniesDocument, options);
        }
export type EmployeeCompaniesQueryHookResult = ReturnType<typeof useEmployeeCompaniesQuery>;
export type EmployeeCompaniesLazyQueryHookResult = ReturnType<typeof useEmployeeCompaniesLazyQuery>;
export type EmployeeCompaniesQueryResult = Apollo.QueryResult<Types.EmployeeCompaniesQuery, Types.EmployeeCompaniesQueryVariables>;
export const EmployeesOfCompanyDocument = gql`
    query EmployeesOfCompany($where: EmployeeWhere) @api(name: generalEmployee) {
  employees(where: $where) {
    uid
    name
    email
    Company {
      uid
      name
    }
  }
}
    `;

/**
 * __useEmployeesOfCompanyQuery__
 *
 * To run a query within a React component, call `useEmployeesOfCompanyQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeesOfCompanyQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeesOfCompanyQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useEmployeesOfCompanyQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeesOfCompanyQuery, Types.EmployeesOfCompanyQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeesOfCompanyQuery, Types.EmployeesOfCompanyQueryVariables>(EmployeesOfCompanyDocument, options);
      }
export function useEmployeesOfCompanyLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeesOfCompanyQuery, Types.EmployeesOfCompanyQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeesOfCompanyQuery, Types.EmployeesOfCompanyQueryVariables>(EmployeesOfCompanyDocument, options);
        }
export type EmployeesOfCompanyQueryHookResult = ReturnType<typeof useEmployeesOfCompanyQuery>;
export type EmployeesOfCompanyLazyQueryHookResult = ReturnType<typeof useEmployeesOfCompanyLazyQuery>;
export type EmployeesOfCompanyQueryResult = Apollo.QueryResult<Types.EmployeesOfCompanyQuery, Types.EmployeesOfCompanyQueryVariables>;