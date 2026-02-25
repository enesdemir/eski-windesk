import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SiteListDocument = gql`
    query SiteList($where: SiteWhere, $options: SiteOptions) @api(name: generalSite) {
  sites(where: $where, options: $options) {
    name
    uid
    taxOffice
    emails
    managementTitle
    ownerShipStartDate
    phoneNumbers
    taxNumber
    transferDate
    contractorCompany
    avenue
    city
    country
    district
    doorNumber
    neighborhood
    postalCode
    street
    siteBankNumber
    workSpace {
      referenceId
      isDeleted
      createdAt
      canDelete
      uid
      updatedAt
    }
  }
}
    `;

/**
 * __useSiteListQuery__
 *
 * To run a query within a React component, call `useSiteListQuery` and pass it any options that fit your needs.
 * When your component renders, `useSiteListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSiteListQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useSiteListQuery(baseOptions?: Apollo.QueryHookOptions<Types.SiteListQuery, Types.SiteListQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SiteListQuery, Types.SiteListQueryVariables>(SiteListDocument, options);
      }
export function useSiteListLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SiteListQuery, Types.SiteListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SiteListQuery, Types.SiteListQueryVariables>(SiteListDocument, options);
        }
export type SiteListQueryHookResult = ReturnType<typeof useSiteListQuery>;
export type SiteListLazyQueryHookResult = ReturnType<typeof useSiteListLazyQuery>;
export type SiteListQueryResult = Apollo.QueryResult<Types.SiteListQuery, Types.SiteListQueryVariables>;