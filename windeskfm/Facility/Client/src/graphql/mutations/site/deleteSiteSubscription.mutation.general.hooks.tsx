import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const DeleteSiteSubscriptionsDocument = gql`
    mutation DeleteSiteSubscriptions($where: SiteSubscriptionWhere, $delete: SiteSubscriptionDeleteInput) @api(name: generalSite) {
  deleteSiteSubscriptions(where: $where, delete: $delete) {
    nodesDeleted
  }
}
    `;
export type DeleteSiteSubscriptionsMutationFn = Apollo.MutationFunction<Types.DeleteSiteSubscriptionsMutation, Types.DeleteSiteSubscriptionsMutationVariables>;

/**
 * __useDeleteSiteSubscriptionsMutation__
 *
 * To run a mutation, you first call `useDeleteSiteSubscriptionsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteSiteSubscriptionsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteSiteSubscriptionsMutation, { data, loading, error }] = useDeleteSiteSubscriptionsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      delete: // value for 'delete'
 *   },
 * });
 */
export function useDeleteSiteSubscriptionsMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteSiteSubscriptionsMutation, Types.DeleteSiteSubscriptionsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteSiteSubscriptionsMutation, Types.DeleteSiteSubscriptionsMutationVariables>(DeleteSiteSubscriptionsDocument, options);
      }
export type DeleteSiteSubscriptionsMutationHookResult = ReturnType<typeof useDeleteSiteSubscriptionsMutation>;
export type DeleteSiteSubscriptionsMutationResult = Apollo.MutationResult<Types.DeleteSiteSubscriptionsMutation>;
export type DeleteSiteSubscriptionsMutationOptions = Apollo.BaseMutationOptions<Types.DeleteSiteSubscriptionsMutation, Types.DeleteSiteSubscriptionsMutationVariables>;