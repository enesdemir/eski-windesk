import * as Types from '../../types/facility.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateWareHouseDocument = gql`
    mutation CreateWareHouse($createWareHouseInput: CreateWareHouseInput!) @api(name: facility) {
  createWareHouse(createWareHouseInput: $createWareHouseInput) {
    id
    labels
    properties {
      key
      name
      id
    }
  }
}
    `;
export type CreateWareHouseMutationFn = Apollo.MutationFunction<Types.CreateWareHouseMutation, Types.CreateWareHouseMutationVariables>;

/**
 * __useCreateWareHouseMutation__
 *
 * To run a mutation, you first call `useCreateWareHouseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateWareHouseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createWareHouseMutation, { data, loading, error }] = useCreateWareHouseMutation({
 *   variables: {
 *      createWareHouseInput: // value for 'createWareHouseInput'
 *   },
 * });
 */
export function useCreateWareHouseMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateWareHouseMutation, Types.CreateWareHouseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateWareHouseMutation, Types.CreateWareHouseMutationVariables>(CreateWareHouseDocument, options);
      }
export type CreateWareHouseMutationHookResult = ReturnType<typeof useCreateWareHouseMutation>;
export type CreateWareHouseMutationResult = Apollo.MutationResult<Types.CreateWareHouseMutation>;
export type CreateWareHouseMutationOptions = Apollo.BaseMutationOptions<Types.CreateWareHouseMutation, Types.CreateWareHouseMutationVariables>;
export const UpdateWareHouseDocument = gql`
    mutation UpdateWareHouse($updateWareHouseInput: UpdateWareHouseInput!) @api(name: facility) {
  updateWareHouse(updateWareHouseInput: $updateWareHouseInput) {
    id
    labels
  }
}
    `;
export type UpdateWareHouseMutationFn = Apollo.MutationFunction<Types.UpdateWareHouseMutation, Types.UpdateWareHouseMutationVariables>;

/**
 * __useUpdateWareHouseMutation__
 *
 * To run a mutation, you first call `useUpdateWareHouseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateWareHouseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateWareHouseMutation, { data, loading, error }] = useUpdateWareHouseMutation({
 *   variables: {
 *      updateWareHouseInput: // value for 'updateWareHouseInput'
 *   },
 * });
 */
export function useUpdateWareHouseMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateWareHouseMutation, Types.UpdateWareHouseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateWareHouseMutation, Types.UpdateWareHouseMutationVariables>(UpdateWareHouseDocument, options);
      }
export type UpdateWareHouseMutationHookResult = ReturnType<typeof useUpdateWareHouseMutation>;
export type UpdateWareHouseMutationResult = Apollo.MutationResult<Types.UpdateWareHouseMutation>;
export type UpdateWareHouseMutationOptions = Apollo.BaseMutationOptions<Types.UpdateWareHouseMutation, Types.UpdateWareHouseMutationVariables>;
export const DeleteWareHouseDocument = gql`
    mutation DeleteWareHouse($deleteWareHouseId: ID!) @api(name: facility) {
  deleteWareHouse(id: $deleteWareHouseId) {
    status
    message
  }
}
    `;
export type DeleteWareHouseMutationFn = Apollo.MutationFunction<Types.DeleteWareHouseMutation, Types.DeleteWareHouseMutationVariables>;

/**
 * __useDeleteWareHouseMutation__
 *
 * To run a mutation, you first call `useDeleteWareHouseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteWareHouseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteWareHouseMutation, { data, loading, error }] = useDeleteWareHouseMutation({
 *   variables: {
 *      deleteWareHouseId: // value for 'deleteWareHouseId'
 *   },
 * });
 */
export function useDeleteWareHouseMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteWareHouseMutation, Types.DeleteWareHouseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteWareHouseMutation, Types.DeleteWareHouseMutationVariables>(DeleteWareHouseDocument, options);
      }
export type DeleteWareHouseMutationHookResult = ReturnType<typeof useDeleteWareHouseMutation>;
export type DeleteWareHouseMutationResult = Apollo.MutationResult<Types.DeleteWareHouseMutation>;
export type DeleteWareHouseMutationOptions = Apollo.BaseMutationOptions<Types.DeleteWareHouseMutation, Types.DeleteWareHouseMutationVariables>;