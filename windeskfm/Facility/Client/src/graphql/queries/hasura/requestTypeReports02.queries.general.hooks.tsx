import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Dashboard_User_Service_Authorisation_ReportDocument = gql`
    query Analytical_Dashboard_User_Service_Authorisation_Report($where: analytical_Dashboard_User_Service_Authorisation_Report_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Dashboard_User_Service_Authorisation_Report(
    where: $where
    limit: $limit
    offset: $offset
  ) {
    First_Name
    Last_Name
    Request_Group_Code
    Request_Group_Name
    State
    User_Name
    WorkSpace_Id
    WorkSpace_Name
  }
  analytical_Dashboard_User_Service_Authorisation_Report_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery__
 *
 * To run a query within a React component, call `useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Dashboard_User_Service_Authorisation_ReportQuery, Types.Analytical_Dashboard_User_Service_Authorisation_ReportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Dashboard_User_Service_Authorisation_ReportQuery, Types.Analytical_Dashboard_User_Service_Authorisation_ReportQueryVariables>(Analytical_Dashboard_User_Service_Authorisation_ReportDocument, options);
      }
export function useAnalytical_Dashboard_User_Service_Authorisation_ReportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Dashboard_User_Service_Authorisation_ReportQuery, Types.Analytical_Dashboard_User_Service_Authorisation_ReportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Dashboard_User_Service_Authorisation_ReportQuery, Types.Analytical_Dashboard_User_Service_Authorisation_ReportQueryVariables>(Analytical_Dashboard_User_Service_Authorisation_ReportDocument, options);
        }
export type Analytical_Dashboard_User_Service_Authorisation_ReportQueryHookResult = ReturnType<typeof useAnalytical_Dashboard_User_Service_Authorisation_ReportQuery>;
export type Analytical_Dashboard_User_Service_Authorisation_ReportLazyQueryHookResult = ReturnType<typeof useAnalytical_Dashboard_User_Service_Authorisation_ReportLazyQuery>;
export type Analytical_Dashboard_User_Service_Authorisation_ReportQueryResult = Apollo.QueryResult<Types.Analytical_Dashboard_User_Service_Authorisation_ReportQuery, Types.Analytical_Dashboard_User_Service_Authorisation_ReportQueryVariables>;