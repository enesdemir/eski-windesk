import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SiteBusinessInformationsDocument = gql`
    query SiteBusinessInformations($where: SiteBusinessInformationWhere) @api(name: generalSite) {
  siteBusinessInformations(where: $where) {
    uid
    isDeleted
    managementType
    managementRegion
    heatingMethod
    meterReadingCompany
    securityCompany
    elevatorMaintenanceCompany
    legalOffice
    besCompany
    responsiblePersonnel
    siteManager
    firstKeyDeliveryDate
    landscapeArea
  }
}
    `;

/**
 * __useSiteBusinessInformationsQuery__
 *
 * To run a query within a React component, call `useSiteBusinessInformationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSiteBusinessInformationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSiteBusinessInformationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSiteBusinessInformationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SiteBusinessInformationsQuery, Types.SiteBusinessInformationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SiteBusinessInformationsQuery, Types.SiteBusinessInformationsQueryVariables>(SiteBusinessInformationsDocument, options);
      }
export function useSiteBusinessInformationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SiteBusinessInformationsQuery, Types.SiteBusinessInformationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SiteBusinessInformationsQuery, Types.SiteBusinessInformationsQueryVariables>(SiteBusinessInformationsDocument, options);
        }
export type SiteBusinessInformationsQueryHookResult = ReturnType<typeof useSiteBusinessInformationsQuery>;
export type SiteBusinessInformationsLazyQueryHookResult = ReturnType<typeof useSiteBusinessInformationsLazyQuery>;
export type SiteBusinessInformationsQueryResult = Apollo.QueryResult<Types.SiteBusinessInformationsQuery, Types.SiteBusinessInformationsQueryVariables>;