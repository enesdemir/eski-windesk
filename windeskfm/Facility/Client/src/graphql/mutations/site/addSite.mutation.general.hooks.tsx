import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSitesDocument = gql`
    mutation CreateSites($input: [SiteCreateInput!]!) @api(name: generalSite) {
  createSites(input: $input) {
    __typename
  }
}
    `;
export type CreateSitesMutationFn = Apollo.MutationFunction<Types.CreateSitesMutation, Types.CreateSitesMutationVariables>;

/**
 * __useCreateSitesMutation__
 *
 * To run a mutation, you first call `useCreateSitesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSitesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSitesMutation, { data, loading, error }] = useCreateSitesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSitesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSitesMutation, Types.CreateSitesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSitesMutation, Types.CreateSitesMutationVariables>(CreateSitesDocument, options);
      }
export type CreateSitesMutationHookResult = ReturnType<typeof useCreateSitesMutation>;
export type CreateSitesMutationResult = Apollo.MutationResult<Types.CreateSitesMutation>;
export type CreateSitesMutationOptions = Apollo.BaseMutationOptions<Types.CreateSitesMutation, Types.CreateSitesMutationVariables>;
export const UpdateSitesDocument = gql`
    mutation UpdateSites($update: SiteUpdateInput, $where: SiteWhere) @api(name: generalSite) {
  updateSites(update: $update, where: $where) {
    __typename
  }
}
    `;
export type UpdateSitesMutationFn = Apollo.MutationFunction<Types.UpdateSitesMutation, Types.UpdateSitesMutationVariables>;

/**
 * __useUpdateSitesMutation__
 *
 * To run a mutation, you first call `useUpdateSitesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSitesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSitesMutation, { data, loading, error }] = useUpdateSitesMutation({
 *   variables: {
 *      update: // value for 'update'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useUpdateSitesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSitesMutation, Types.UpdateSitesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSitesMutation, Types.UpdateSitesMutationVariables>(UpdateSitesDocument, options);
      }
export type UpdateSitesMutationHookResult = ReturnType<typeof useUpdateSitesMutation>;
export type UpdateSitesMutationResult = Apollo.MutationResult<Types.UpdateSitesMutation>;
export type UpdateSitesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSitesMutation, Types.UpdateSitesMutationVariables>;