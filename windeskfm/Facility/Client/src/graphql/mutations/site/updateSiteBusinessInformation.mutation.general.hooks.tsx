import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateSiteBusinessInformationsDocument = gql`
    mutation UpdateSiteBusinessInformations($where: SiteBusinessInformationWhere, $update: SiteBusinessInformationUpdateInput) @api(name: generalSite) {
  updateSiteBusinessInformations(where: $where, update: $update) {
    siteBusinessInformations {
      uid
    }
  }
}
    `;
export type UpdateSiteBusinessInformationsMutationFn = Apollo.MutationFunction<Types.UpdateSiteBusinessInformationsMutation, Types.UpdateSiteBusinessInformationsMutationVariables>;

/**
 * __useUpdateSiteBusinessInformationsMutation__
 *
 * To run a mutation, you first call `useUpdateSiteBusinessInformationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSiteBusinessInformationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSiteBusinessInformationsMutation, { data, loading, error }] = useUpdateSiteBusinessInformationsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateSiteBusinessInformationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSiteBusinessInformationsMutation, Types.UpdateSiteBusinessInformationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSiteBusinessInformationsMutation, Types.UpdateSiteBusinessInformationsMutationVariables>(UpdateSiteBusinessInformationsDocument, options);
      }
export type UpdateSiteBusinessInformationsMutationHookResult = ReturnType<typeof useUpdateSiteBusinessInformationsMutation>;
export type UpdateSiteBusinessInformationsMutationResult = Apollo.MutationResult<Types.UpdateSiteBusinessInformationsMutation>;
export type UpdateSiteBusinessInformationsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSiteBusinessInformationsMutation, Types.UpdateSiteBusinessInformationsMutationVariables>;