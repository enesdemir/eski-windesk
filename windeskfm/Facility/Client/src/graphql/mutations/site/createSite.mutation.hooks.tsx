import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSiteDocument = gql`
    mutation CreateSite($input: CreateSiteInput) @api(name: site) {
  createSite(input: $input) {
    data {
      name
      siteBankNumber
    }
    message
    statusCode
    success
  }
}
    `;
export type CreateSiteMutationFn = Apollo.MutationFunction<Types.CreateSiteMutation, Types.CreateSiteMutationVariables>;

/**
 * __useCreateSiteMutation__
 *
 * To run a mutation, you first call `useCreateSiteMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSiteMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSiteMutation, { data, loading, error }] = useCreateSiteMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSiteMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSiteMutation, Types.CreateSiteMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSiteMutation, Types.CreateSiteMutationVariables>(CreateSiteDocument, options);
      }
export type CreateSiteMutationHookResult = ReturnType<typeof useCreateSiteMutation>;
export type CreateSiteMutationResult = Apollo.MutationResult<Types.CreateSiteMutation>;
export type CreateSiteMutationOptions = Apollo.BaseMutationOptions<Types.CreateSiteMutation, Types.CreateSiteMutationVariables>;