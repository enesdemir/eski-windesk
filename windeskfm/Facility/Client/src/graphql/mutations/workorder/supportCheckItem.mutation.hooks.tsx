import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AddChecksToSupportNodesDocument = gql`
    mutation AddChecksToSupportNodes($addChecksToSupportNodesInput: AddChecksToSupportNodesInput) @api(name: workspace) {
  addChecksToSupportNodes(
    addChecksToSupportNodesInput: $addChecksToSupportNodesInput
  ) {
    status
    message
  }
}
    `;
export type AddChecksToSupportNodesMutationFn = Apollo.MutationFunction<Types.AddChecksToSupportNodesMutation, Types.AddChecksToSupportNodesMutationVariables>;

/**
 * __useAddChecksToSupportNodesMutation__
 *
 * To run a mutation, you first call `useAddChecksToSupportNodesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddChecksToSupportNodesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addChecksToSupportNodesMutation, { data, loading, error }] = useAddChecksToSupportNodesMutation({
 *   variables: {
 *      addChecksToSupportNodesInput: // value for 'addChecksToSupportNodesInput'
 *   },
 * });
 */
export function useAddChecksToSupportNodesMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddChecksToSupportNodesMutation, Types.AddChecksToSupportNodesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddChecksToSupportNodesMutation, Types.AddChecksToSupportNodesMutationVariables>(AddChecksToSupportNodesDocument, options);
      }
export type AddChecksToSupportNodesMutationHookResult = ReturnType<typeof useAddChecksToSupportNodesMutation>;
export type AddChecksToSupportNodesMutationResult = Apollo.MutationResult<Types.AddChecksToSupportNodesMutation>;
export type AddChecksToSupportNodesMutationOptions = Apollo.BaseMutationOptions<Types.AddChecksToSupportNodesMutation, Types.AddChecksToSupportNodesMutationVariables>;