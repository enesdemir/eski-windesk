import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetAllContactsDocument = gql`
    query GetAllContacts($where: ContactMainWhere, $parentOfContactsWhere2: ContactWhere, $options: ContactOptions, $parentOfContactsConnectionWhere2: ContactMainParentOfContactsConnectionWhere) @api(name: generalFacility) {
  contactMains(where: $where) {
    id
    parentOfContacts(where: $parentOfContactsWhere2, options: $options) {
      id
      name
      isDeleted
      company
      country
      createdBy
      email
      givenName
      familyName
      phone
      department
      description
      organizationCode
      postalBox
      postalCode
      stateRegion
      street
      tag
      town
      canDelete
      isActive
      key
    }
    parentOfContactsConnection(where: $parentOfContactsConnectionWhere2) {
      totalCount
    }
  }
}
    `;

/**
 * __useGetAllContactsQuery__
 *
 * To run a query within a React component, call `useGetAllContactsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetAllContactsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetAllContactsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfContactsWhere2: // value for 'parentOfContactsWhere2'
 *      options: // value for 'options'
 *      parentOfContactsConnectionWhere2: // value for 'parentOfContactsConnectionWhere2'
 *   },
 * });
 */
export function useGetAllContactsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetAllContactsQuery, Types.GetAllContactsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetAllContactsQuery, Types.GetAllContactsQueryVariables>(GetAllContactsDocument, options);
      }
export function useGetAllContactsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetAllContactsQuery, Types.GetAllContactsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetAllContactsQuery, Types.GetAllContactsQueryVariables>(GetAllContactsDocument, options);
        }
export type GetAllContactsQueryHookResult = ReturnType<typeof useGetAllContactsQuery>;
export type GetAllContactsLazyQueryHookResult = ReturnType<typeof useGetAllContactsLazyQuery>;
export type GetAllContactsQueryResult = Apollo.QueryResult<Types.GetAllContactsQuery, Types.GetAllContactsQueryVariables>;