import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Copy_ChecklistDocument = gql`
    mutation Copy_Checklist($copyChecklistInput: CopyChecklistInput) @api(name: workspace) {
  copyChecklist(copyChecklistInput: $copyChecklistInput) {
    createdAt
  }
}
    `;
export type Copy_ChecklistMutationFn = Apollo.MutationFunction<Types.Copy_ChecklistMutation, Types.Copy_ChecklistMutationVariables>;

/**
 * __useCopy_ChecklistMutation__
 *
 * To run a mutation, you first call `useCopy_ChecklistMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCopy_ChecklistMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [copyChecklistMutation, { data, loading, error }] = useCopy_ChecklistMutation({
 *   variables: {
 *      copyChecklistInput: // value for 'copyChecklistInput'
 *   },
 * });
 */
export function useCopy_ChecklistMutation(baseOptions?: Apollo.MutationHookOptions<Types.Copy_ChecklistMutation, Types.Copy_ChecklistMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Copy_ChecklistMutation, Types.Copy_ChecklistMutationVariables>(Copy_ChecklistDocument, options);
      }
export type Copy_ChecklistMutationHookResult = ReturnType<typeof useCopy_ChecklistMutation>;
export type Copy_ChecklistMutationResult = Apollo.MutationResult<Types.Copy_ChecklistMutation>;
export type Copy_ChecklistMutationOptions = Apollo.BaseMutationOptions<Types.Copy_ChecklistMutation, Types.Copy_ChecklistMutationVariables>;