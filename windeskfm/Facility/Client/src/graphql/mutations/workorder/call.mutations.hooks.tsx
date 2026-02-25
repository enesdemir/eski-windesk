import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateCallDocument = gql`
    mutation CreateCall($createCallInput: CreateCallInput!) @api(name: workspace) {
  createCall(createCallInput: $createCallInput) {
    callCode
    description
    id
    uid
    status
    resultCode
    direction
    channel
    code
    no
    key
  }
}
    `;
export type CreateCallMutationFn = Apollo.MutationFunction<Types.CreateCallMutation, Types.CreateCallMutationVariables>;

/**
 * __useCreateCallMutation__
 *
 * To run a mutation, you first call `useCreateCallMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCallMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCallMutation, { data, loading, error }] = useCreateCallMutation({
 *   variables: {
 *      createCallInput: // value for 'createCallInput'
 *   },
 * });
 */
export function useCreateCallMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCallMutation, Types.CreateCallMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCallMutation, Types.CreateCallMutationVariables>(CreateCallDocument, options);
      }
export type CreateCallMutationHookResult = ReturnType<typeof useCreateCallMutation>;
export type CreateCallMutationResult = Apollo.MutationResult<Types.CreateCallMutation>;
export type CreateCallMutationOptions = Apollo.BaseMutationOptions<Types.CreateCallMutation, Types.CreateCallMutationVariables>;
export const UpdateCallDocument = gql`
    mutation UpdateCall($updateCallInput: UpdateCallInput!) @api(name: workspace) {
  updateCall(updateCallInput: $updateCallInput) {
    callCode
    description
    id
    uid
    status
    resultCode
    direction
    channel
    code
    no
    key
  }
}
    `;
export type UpdateCallMutationFn = Apollo.MutationFunction<Types.UpdateCallMutation, Types.UpdateCallMutationVariables>;

/**
 * __useUpdateCallMutation__
 *
 * To run a mutation, you first call `useUpdateCallMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCallMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCallMutation, { data, loading, error }] = useUpdateCallMutation({
 *   variables: {
 *      updateCallInput: // value for 'updateCallInput'
 *   },
 * });
 */
export function useUpdateCallMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCallMutation, Types.UpdateCallMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCallMutation, Types.UpdateCallMutationVariables>(UpdateCallDocument, options);
      }
export type UpdateCallMutationHookResult = ReturnType<typeof useUpdateCallMutation>;
export type UpdateCallMutationResult = Apollo.MutationResult<Types.UpdateCallMutation>;
export type UpdateCallMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCallMutation, Types.UpdateCallMutationVariables>;