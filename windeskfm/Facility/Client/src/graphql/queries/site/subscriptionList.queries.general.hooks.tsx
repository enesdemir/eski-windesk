import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SiteSubscriptionsDocument = gql`
    query SiteSubscriptions($where: SiteSubscriptionWhere) @api(name: generalSite) {
  siteSubscriptions(where: $where) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    type
    institution
    subscriptionOwner
    block
    description
    operationNumber
    customerNumber
    contractNumber
    installationNumber
    invoiceNumber
    subscriberNumber
    subscriptionStartDate
    subscriptionEndDate
    automaticPaymentBankAccount
    Document {
      fileName
      name
      type
      uid
      url
      description
    }
    VirtualBuilding {
      referenceId
    }
  }
}
    `;

/**
 * __useSiteSubscriptionsQuery__
 *
 * To run a query within a React component, call `useSiteSubscriptionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSiteSubscriptionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSiteSubscriptionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSiteSubscriptionsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SiteSubscriptionsQuery, Types.SiteSubscriptionsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SiteSubscriptionsQuery, Types.SiteSubscriptionsQueryVariables>(SiteSubscriptionsDocument, options);
      }
export function useSiteSubscriptionsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SiteSubscriptionsQuery, Types.SiteSubscriptionsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SiteSubscriptionsQuery, Types.SiteSubscriptionsQueryVariables>(SiteSubscriptionsDocument, options);
        }
export type SiteSubscriptionsQueryHookResult = ReturnType<typeof useSiteSubscriptionsQuery>;
export type SiteSubscriptionsLazyQueryHookResult = ReturnType<typeof useSiteSubscriptionsLazyQuery>;
export type SiteSubscriptionsQueryResult = Apollo.QueryResult<Types.SiteSubscriptionsQuery, Types.SiteSubscriptionsQueryVariables>;