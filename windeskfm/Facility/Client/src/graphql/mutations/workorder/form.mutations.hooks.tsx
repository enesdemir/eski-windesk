import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateFormDocument = gql`
    mutation CreateForm($createFormInput: CreateFormInput!) @api(name: workspace) {
  createForm(createFormInput: $createFormInput) {
    id
  }
}
    `;
export type CreateFormMutationFn = Apollo.MutationFunction<Types.CreateFormMutation, Types.CreateFormMutationVariables>;

/**
 * __useCreateFormMutation__
 *
 * To run a mutation, you first call `useCreateFormMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateFormMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createFormMutation, { data, loading, error }] = useCreateFormMutation({
 *   variables: {
 *      createFormInput: // value for 'createFormInput'
 *   },
 * });
 */
export function useCreateFormMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateFormMutation, Types.CreateFormMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateFormMutation, Types.CreateFormMutationVariables>(CreateFormDocument, options);
      }
export type CreateFormMutationHookResult = ReturnType<typeof useCreateFormMutation>;
export type CreateFormMutationResult = Apollo.MutationResult<Types.CreateFormMutation>;
export type CreateFormMutationOptions = Apollo.BaseMutationOptions<Types.CreateFormMutation, Types.CreateFormMutationVariables>;
export const UpdateFormDocument = gql`
    mutation UpdateForm($updateFormInput: UpdateFormInput!) @api(name: workspace) {
  updateForm(updateFormInput: $updateFormInput) {
    id
  }
}
    `;
export type UpdateFormMutationFn = Apollo.MutationFunction<Types.UpdateFormMutation, Types.UpdateFormMutationVariables>;

/**
 * __useUpdateFormMutation__
 *
 * To run a mutation, you first call `useUpdateFormMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateFormMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateFormMutation, { data, loading, error }] = useUpdateFormMutation({
 *   variables: {
 *      updateFormInput: // value for 'updateFormInput'
 *   },
 * });
 */
export function useUpdateFormMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateFormMutation, Types.UpdateFormMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateFormMutation, Types.UpdateFormMutationVariables>(UpdateFormDocument, options);
      }
export type UpdateFormMutationHookResult = ReturnType<typeof useUpdateFormMutation>;
export type UpdateFormMutationResult = Apollo.MutationResult<Types.UpdateFormMutation>;
export type UpdateFormMutationOptions = Apollo.BaseMutationOptions<Types.UpdateFormMutation, Types.UpdateFormMutationVariables>;