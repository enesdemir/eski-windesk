import * as Types from '../../types/facility.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateMappedSpaceDocument = gql`
    mutation CreateMappedSpace($createMappedSpaceInput: CreateMappedSpaceInput!) @api(name: facility) {
  createMappedSpace(createMappedSpaceInput: $createMappedSpaceInput) {
    name
  }
}
    `;
export type CreateMappedSpaceMutationFn = Apollo.MutationFunction<Types.CreateMappedSpaceMutation, Types.CreateMappedSpaceMutationVariables>;

/**
 * __useCreateMappedSpaceMutation__
 *
 * To run a mutation, you first call `useCreateMappedSpaceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateMappedSpaceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createMappedSpaceMutation, { data, loading, error }] = useCreateMappedSpaceMutation({
 *   variables: {
 *      createMappedSpaceInput: // value for 'createMappedSpaceInput'
 *   },
 * });
 */
export function useCreateMappedSpaceMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateMappedSpaceMutation, Types.CreateMappedSpaceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateMappedSpaceMutation, Types.CreateMappedSpaceMutationVariables>(CreateMappedSpaceDocument, options);
      }
export type CreateMappedSpaceMutationHookResult = ReturnType<typeof useCreateMappedSpaceMutation>;
export type CreateMappedSpaceMutationResult = Apollo.MutationResult<Types.CreateMappedSpaceMutation>;
export type CreateMappedSpaceMutationOptions = Apollo.BaseMutationOptions<Types.CreateMappedSpaceMutation, Types.CreateMappedSpaceMutationVariables>;
export const DeleteMappedSpaceDocument = gql`
    mutation DeleteMappedSpace($deleteMappedSpaceInput: DeleteMappedSpaceInput!) @api(name: facility) {
  deleteMappedSpace(deleteMappedSpaceInput: $deleteMappedSpaceInput) {
    name
  }
}
    `;
export type DeleteMappedSpaceMutationFn = Apollo.MutationFunction<Types.DeleteMappedSpaceMutation, Types.DeleteMappedSpaceMutationVariables>;

/**
 * __useDeleteMappedSpaceMutation__
 *
 * To run a mutation, you first call `useDeleteMappedSpaceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteMappedSpaceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteMappedSpaceMutation, { data, loading, error }] = useDeleteMappedSpaceMutation({
 *   variables: {
 *      deleteMappedSpaceInput: // value for 'deleteMappedSpaceInput'
 *   },
 * });
 */
export function useDeleteMappedSpaceMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteMappedSpaceMutation, Types.DeleteMappedSpaceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteMappedSpaceMutation, Types.DeleteMappedSpaceMutationVariables>(DeleteMappedSpaceDocument, options);
      }
export type DeleteMappedSpaceMutationHookResult = ReturnType<typeof useDeleteMappedSpaceMutation>;
export type DeleteMappedSpaceMutationResult = Apollo.MutationResult<Types.DeleteMappedSpaceMutation>;
export type DeleteMappedSpaceMutationOptions = Apollo.BaseMutationOptions<Types.DeleteMappedSpaceMutation, Types.DeleteMappedSpaceMutationVariables>;