import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateCheckItemDocument = gql`
    mutation CreateCheckItem($createCheckItemInput: CreateCheckItemInput!) @api(name: workspace) {
  createCheckItem(createCheckItemInput: $createCheckItemInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      tag
      key
      updatedAt
      canDisplay
      name
      documentRequired
      photoRequired
      inputType
    }
  }
}
    `;
export type CreateCheckItemMutationFn = Apollo.MutationFunction<Types.CreateCheckItemMutation, Types.CreateCheckItemMutationVariables>;

/**
 * __useCreateCheckItemMutation__
 *
 * To run a mutation, you first call `useCreateCheckItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCheckItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCheckItemMutation, { data, loading, error }] = useCreateCheckItemMutation({
 *   variables: {
 *      createCheckItemInput: // value for 'createCheckItemInput'
 *   },
 * });
 */
export function useCreateCheckItemMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCheckItemMutation, Types.CreateCheckItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCheckItemMutation, Types.CreateCheckItemMutationVariables>(CreateCheckItemDocument, options);
      }
export type CreateCheckItemMutationHookResult = ReturnType<typeof useCreateCheckItemMutation>;
export type CreateCheckItemMutationResult = Apollo.MutationResult<Types.CreateCheckItemMutation>;
export type CreateCheckItemMutationOptions = Apollo.BaseMutationOptions<Types.CreateCheckItemMutation, Types.CreateCheckItemMutationVariables>;
export const UpdateCheckItemDocument = gql`
    mutation UpdateCheckItem($updateCheckItemInput: UpdateCheckItemInput!) @api(name: workspace) {
  updateCheckItem(updateCheckItemInput: $updateCheckItemInput) {
    id
    labels
    properties {
      name
      tag
      inputType
      documentRequired
      description
      photoRequired
    }
  }
}
    `;
export type UpdateCheckItemMutationFn = Apollo.MutationFunction<Types.UpdateCheckItemMutation, Types.UpdateCheckItemMutationVariables>;

/**
 * __useUpdateCheckItemMutation__
 *
 * To run a mutation, you first call `useUpdateCheckItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCheckItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCheckItemMutation, { data, loading, error }] = useUpdateCheckItemMutation({
 *   variables: {
 *      updateCheckItemInput: // value for 'updateCheckItemInput'
 *   },
 * });
 */
export function useUpdateCheckItemMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCheckItemMutation, Types.UpdateCheckItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCheckItemMutation, Types.UpdateCheckItemMutationVariables>(UpdateCheckItemDocument, options);
      }
export type UpdateCheckItemMutationHookResult = ReturnType<typeof useUpdateCheckItemMutation>;
export type UpdateCheckItemMutationResult = Apollo.MutationResult<Types.UpdateCheckItemMutation>;
export type UpdateCheckItemMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCheckItemMutation, Types.UpdateCheckItemMutationVariables>;
export const DeleteCheckItemDocument = gql`
    mutation DeleteCheckItem($deleteCheckItemInput: DeleteCheckItemInput!) @api(name: workspace) {
  deleteCheckItem(deleteCheckItemInput: $deleteCheckItemInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
      documentRequired
      photoRequired
      inputType
    }
  }
}
    `;
export type DeleteCheckItemMutationFn = Apollo.MutationFunction<Types.DeleteCheckItemMutation, Types.DeleteCheckItemMutationVariables>;

/**
 * __useDeleteCheckItemMutation__
 *
 * To run a mutation, you first call `useDeleteCheckItemMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCheckItemMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCheckItemMutation, { data, loading, error }] = useDeleteCheckItemMutation({
 *   variables: {
 *      deleteCheckItemInput: // value for 'deleteCheckItemInput'
 *   },
 * });
 */
export function useDeleteCheckItemMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteCheckItemMutation, Types.DeleteCheckItemMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteCheckItemMutation, Types.DeleteCheckItemMutationVariables>(DeleteCheckItemDocument, options);
      }
export type DeleteCheckItemMutationHookResult = ReturnType<typeof useDeleteCheckItemMutation>;
export type DeleteCheckItemMutationResult = Apollo.MutationResult<Types.DeleteCheckItemMutation>;
export type DeleteCheckItemMutationOptions = Apollo.BaseMutationOptions<Types.DeleteCheckItemMutation, Types.DeleteCheckItemMutationVariables>;