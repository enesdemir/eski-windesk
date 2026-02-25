import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_User_AuthorisationDocument = gql`
    query Analytical_User_Authorisation($where: analytical_User_Authorisation_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_User_Authorisation(where: $where, limit: $limit, offset: $offset) {
    Company
    Email
    Employee_Pid
    Employee_Status
    Groups
    Name_Surname
    Roles
    Services
    Username
  }
  analytical_User_Authorisation_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_User_AuthorisationQuery__
 *
 * To run a query within a React component, call `useAnalytical_User_AuthorisationQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_User_AuthorisationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_User_AuthorisationQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_User_AuthorisationQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_User_AuthorisationQuery, Types.Analytical_User_AuthorisationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_User_AuthorisationQuery, Types.Analytical_User_AuthorisationQueryVariables>(Analytical_User_AuthorisationDocument, options);
      }
export function useAnalytical_User_AuthorisationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_User_AuthorisationQuery, Types.Analytical_User_AuthorisationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_User_AuthorisationQuery, Types.Analytical_User_AuthorisationQueryVariables>(Analytical_User_AuthorisationDocument, options);
        }
export type Analytical_User_AuthorisationQueryHookResult = ReturnType<typeof useAnalytical_User_AuthorisationQuery>;
export type Analytical_User_AuthorisationLazyQueryHookResult = ReturnType<typeof useAnalytical_User_AuthorisationLazyQuery>;
export type Analytical_User_AuthorisationQueryResult = Apollo.QueryResult<Types.Analytical_User_AuthorisationQuery, Types.Analytical_User_AuthorisationQueryVariables>;