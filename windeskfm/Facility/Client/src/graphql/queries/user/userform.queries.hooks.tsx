import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UserFormDocument = gql`
    query UserForm($uid: ID, $userSessionsUid2: ID) @api(name: user) {
  User(uid: $uid) {
    uid
    labels
    properties {
      username
      firstName
      lastName
      email
      timeZone
      language
      dateFormat
      jobTitle
      tag
      description
      emailVerified
      isActive
      isExternal
      accessType
      createdAt
      landingPage
      isUpdPasswordEnabled
      isUpdUserLocaleEnabled
      isUpdProfileEnabled
      isVerifyEmailEnabled
      isConfigureOTPEnabled
      company
      department
      imageUrl
    }
  }
  UserSessions(uid: $userSessionsUid2) {
    uid
    username
    userId
    ipAddress
    start
    lastAccess
  }
}
    `;

/**
 * __useUserFormQuery__
 *
 * To run a query within a React component, call `useUserFormQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserFormQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserFormQuery({
 *   variables: {
 *      uid: // value for 'uid'
 *      userSessionsUid2: // value for 'userSessionsUid2'
 *   },
 * });
 */
export function useUserFormQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserFormQuery, Types.UserFormQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserFormQuery, Types.UserFormQueryVariables>(UserFormDocument, options);
      }
export function useUserFormLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserFormQuery, Types.UserFormQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserFormQuery, Types.UserFormQueryVariables>(UserFormDocument, options);
        }
export type UserFormQueryHookResult = ReturnType<typeof useUserFormQuery>;
export type UserFormLazyQueryHookResult = ReturnType<typeof useUserFormLazyQuery>;
export type UserFormQueryResult = Apollo.QueryResult<Types.UserFormQuery, Types.UserFormQueryVariables>;