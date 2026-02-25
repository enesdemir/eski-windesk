import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AddWorkingHoursDocument = gql`
    mutation AddWorkingHours($addWorkingHoursInput: WorkingHoursInput!) @api(name: workspace) {
  addWorkingHours(addWorkingHoursInput: $addWorkingHoursInput) {
    id
    canCopied
    canDelete
    code
    isActive
    isDeleted
    name
  }
}
    `;
export type AddWorkingHoursMutationFn = Apollo.MutationFunction<Types.AddWorkingHoursMutation, Types.AddWorkingHoursMutationVariables>;

/**
 * __useAddWorkingHoursMutation__
 *
 * To run a mutation, you first call `useAddWorkingHoursMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddWorkingHoursMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addWorkingHoursMutation, { data, loading, error }] = useAddWorkingHoursMutation({
 *   variables: {
 *      addWorkingHoursInput: // value for 'addWorkingHoursInput'
 *   },
 * });
 */
export function useAddWorkingHoursMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddWorkingHoursMutation, Types.AddWorkingHoursMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddWorkingHoursMutation, Types.AddWorkingHoursMutationVariables>(AddWorkingHoursDocument, options);
      }
export type AddWorkingHoursMutationHookResult = ReturnType<typeof useAddWorkingHoursMutation>;
export type AddWorkingHoursMutationResult = Apollo.MutationResult<Types.AddWorkingHoursMutation>;
export type AddWorkingHoursMutationOptions = Apollo.BaseMutationOptions<Types.AddWorkingHoursMutation, Types.AddWorkingHoursMutationVariables>;