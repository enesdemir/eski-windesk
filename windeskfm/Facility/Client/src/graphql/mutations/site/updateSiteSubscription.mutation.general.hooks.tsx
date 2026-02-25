import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateSiteSubscriptionsDocument = gql`
    mutation UpdateSiteSubscriptions($where: SiteSubscriptionWhere, $update: SiteSubscriptionUpdateInput) @api(name: generalSite) {
  updateSiteSubscriptions(where: $where, update: $update) {
    siteSubscriptions {
      uid
    }
  }
}
    `;
export type UpdateSiteSubscriptionsMutationFn = Apollo.MutationFunction<Types.UpdateSiteSubscriptionsMutation, Types.UpdateSiteSubscriptionsMutationVariables>;

/**
 * __useUpdateSiteSubscriptionsMutation__
 *
 * To run a mutation, you first call `useUpdateSiteSubscriptionsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSiteSubscriptionsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSiteSubscriptionsMutation, { data, loading, error }] = useUpdateSiteSubscriptionsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateSiteSubscriptionsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSiteSubscriptionsMutation, Types.UpdateSiteSubscriptionsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSiteSubscriptionsMutation, Types.UpdateSiteSubscriptionsMutationVariables>(UpdateSiteSubscriptionsDocument, options);
      }
export type UpdateSiteSubscriptionsMutationHookResult = ReturnType<typeof useUpdateSiteSubscriptionsMutation>;
export type UpdateSiteSubscriptionsMutationResult = Apollo.MutationResult<Types.UpdateSiteSubscriptionsMutation>;
export type UpdateSiteSubscriptionsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSiteSubscriptionsMutation, Types.UpdateSiteSubscriptionsMutationVariables>;