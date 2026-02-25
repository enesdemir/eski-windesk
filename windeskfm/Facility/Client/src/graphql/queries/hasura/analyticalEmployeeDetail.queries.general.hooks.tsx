import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Employee_DetailDocument = gql`
    query Analytical_Employee_Detail($where: analytical_Employee_Detail_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Employee_Detail(where: $where, limit: $limit, offset: $offset) {
    Card_Number
    Company
    Created_Date
    Departmant
    Email
    Employee_Category
    Employee_Pid
    Employee_Status
    First_Name
    Gender
    Identity_Number
    Job_Title
    Last_Name
    Phone
    Update_Date
    Update_Status_Date
    User_Is_Active
    Username
  }
  analytical_Employee_Detail_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Employee_DetailQuery__
 *
 * To run a query within a React component, call `useAnalytical_Employee_DetailQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Employee_DetailQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Employee_DetailQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Employee_DetailQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Employee_DetailQuery, Types.Analytical_Employee_DetailQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Employee_DetailQuery, Types.Analytical_Employee_DetailQueryVariables>(Analytical_Employee_DetailDocument, options);
      }
export function useAnalytical_Employee_DetailLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Employee_DetailQuery, Types.Analytical_Employee_DetailQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Employee_DetailQuery, Types.Analytical_Employee_DetailQueryVariables>(Analytical_Employee_DetailDocument, options);
        }
export type Analytical_Employee_DetailQueryHookResult = ReturnType<typeof useAnalytical_Employee_DetailQuery>;
export type Analytical_Employee_DetailLazyQueryHookResult = ReturnType<typeof useAnalytical_Employee_DetailLazyQuery>;
export type Analytical_Employee_DetailQueryResult = Apollo.QueryResult<Types.Analytical_Employee_DetailQuery, Types.Analytical_Employee_DetailQueryVariables>;