import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSiteBusinessInformationsDocument = gql`
    mutation CreateSiteBusinessInformations($input: [SiteBusinessInformationCreateInput!]!) @api(name: generalSite) {
  createSiteBusinessInformations(input: $input) {
    siteBusinessInformations {
      siteManager
    }
  }
}
    `;
export type CreateSiteBusinessInformationsMutationFn = Apollo.MutationFunction<Types.CreateSiteBusinessInformationsMutation, Types.CreateSiteBusinessInformationsMutationVariables>;

/**
 * __useCreateSiteBusinessInformationsMutation__
 *
 * To run a mutation, you first call `useCreateSiteBusinessInformationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSiteBusinessInformationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSiteBusinessInformationsMutation, { data, loading, error }] = useCreateSiteBusinessInformationsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSiteBusinessInformationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSiteBusinessInformationsMutation, Types.CreateSiteBusinessInformationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSiteBusinessInformationsMutation, Types.CreateSiteBusinessInformationsMutationVariables>(CreateSiteBusinessInformationsDocument, options);
      }
export type CreateSiteBusinessInformationsMutationHookResult = ReturnType<typeof useCreateSiteBusinessInformationsMutation>;
export type CreateSiteBusinessInformationsMutationResult = Apollo.MutationResult<Types.CreateSiteBusinessInformationsMutation>;
export type CreateSiteBusinessInformationsMutationOptions = Apollo.BaseMutationOptions<Types.CreateSiteBusinessInformationsMutation, Types.CreateSiteBusinessInformationsMutationVariables>;