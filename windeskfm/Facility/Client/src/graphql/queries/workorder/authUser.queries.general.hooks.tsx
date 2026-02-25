import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AuthUsersDocument = gql`
    query AuthUsers @api(name: generalWorkspace) {
  authUsers {
    name
    id
    labels
    workSpacesHasMember {
      name
      workflows {
        parentOfWorkFlows {
          id
          labels
          name
        }
      }
    }
  }
}
    `;

/**
 * __useAuthUsersQuery__
 *
 * To run a query within a React component, call `useAuthUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useAuthUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAuthUsersQuery({
 *   variables: {
 *   },
 * });
 */
export function useAuthUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.AuthUsersQuery, Types.AuthUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AuthUsersQuery, Types.AuthUsersQueryVariables>(AuthUsersDocument, options);
      }
export function useAuthUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AuthUsersQuery, Types.AuthUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AuthUsersQuery, Types.AuthUsersQueryVariables>(AuthUsersDocument, options);
        }
export type AuthUsersQueryHookResult = ReturnType<typeof useAuthUsersQuery>;
export type AuthUsersLazyQueryHookResult = ReturnType<typeof useAuthUsersLazyQuery>;
export type AuthUsersQueryResult = Apollo.QueryResult<Types.AuthUsersQuery, Types.AuthUsersQueryVariables>;