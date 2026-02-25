import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSiteSubscriptionsDocument = gql`
    mutation CreateSiteSubscriptions($input: [SiteSubscriptionCreateInput!]!) @api(name: generalSite) {
  createSiteSubscriptions(input: $input) {
    siteSubscriptions {
      block
      description
      uid
    }
  }
}
    `;
export type CreateSiteSubscriptionsMutationFn = Apollo.MutationFunction<Types.CreateSiteSubscriptionsMutation, Types.CreateSiteSubscriptionsMutationVariables>;

/**
 * __useCreateSiteSubscriptionsMutation__
 *
 * To run a mutation, you first call `useCreateSiteSubscriptionsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSiteSubscriptionsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSiteSubscriptionsMutation, { data, loading, error }] = useCreateSiteSubscriptionsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSiteSubscriptionsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSiteSubscriptionsMutation, Types.CreateSiteSubscriptionsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSiteSubscriptionsMutation, Types.CreateSiteSubscriptionsMutationVariables>(CreateSiteSubscriptionsDocument, options);
      }
export type CreateSiteSubscriptionsMutationHookResult = ReturnType<typeof useCreateSiteSubscriptionsMutation>;
export type CreateSiteSubscriptionsMutationResult = Apollo.MutationResult<Types.CreateSiteSubscriptionsMutation>;
export type CreateSiteSubscriptionsMutationOptions = Apollo.BaseMutationOptions<Types.CreateSiteSubscriptionsMutation, Types.CreateSiteSubscriptionsMutationVariables>;