import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSlaCalendarDocument = gql`
    mutation CreateSlaCalendar($createSlaCalendarInput: CreateSlaCalendarInput!) @api(name: workspace) {
  createSlaCalendar(createSlaCalendarInput: $createSlaCalendarInput) {
    id
    key
    isActive
    isDeleted
    canDisplay
    canDelete
    createdAt
    updatedAt
    name
    description
    tag
  }
}
    `;
export type CreateSlaCalendarMutationFn = Apollo.MutationFunction<Types.CreateSlaCalendarMutation, Types.CreateSlaCalendarMutationVariables>;

/**
 * __useCreateSlaCalendarMutation__
 *
 * To run a mutation, you first call `useCreateSlaCalendarMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSlaCalendarMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSlaCalendarMutation, { data, loading, error }] = useCreateSlaCalendarMutation({
 *   variables: {
 *      createSlaCalendarInput: // value for 'createSlaCalendarInput'
 *   },
 * });
 */
export function useCreateSlaCalendarMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSlaCalendarMutation, Types.CreateSlaCalendarMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSlaCalendarMutation, Types.CreateSlaCalendarMutationVariables>(CreateSlaCalendarDocument, options);
      }
export type CreateSlaCalendarMutationHookResult = ReturnType<typeof useCreateSlaCalendarMutation>;
export type CreateSlaCalendarMutationResult = Apollo.MutationResult<Types.CreateSlaCalendarMutation>;
export type CreateSlaCalendarMutationOptions = Apollo.BaseMutationOptions<Types.CreateSlaCalendarMutation, Types.CreateSlaCalendarMutationVariables>;
export const DeleteSlaCalendarDocument = gql`
    mutation DeleteSlaCalendar($deleteSlaCalendarInput: CreateSlaCalendarInput!) @api(name: workspace) {
  deleteSlaCalendar(deleteSlaCalendarInput: $deleteSlaCalendarInput) {
    id
  }
}
    `;
export type DeleteSlaCalendarMutationFn = Apollo.MutationFunction<Types.DeleteSlaCalendarMutation, Types.DeleteSlaCalendarMutationVariables>;

/**
 * __useDeleteSlaCalendarMutation__
 *
 * To run a mutation, you first call `useDeleteSlaCalendarMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteSlaCalendarMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteSlaCalendarMutation, { data, loading, error }] = useDeleteSlaCalendarMutation({
 *   variables: {
 *      deleteSlaCalendarInput: // value for 'deleteSlaCalendarInput'
 *   },
 * });
 */
export function useDeleteSlaCalendarMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteSlaCalendarMutation, Types.DeleteSlaCalendarMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteSlaCalendarMutation, Types.DeleteSlaCalendarMutationVariables>(DeleteSlaCalendarDocument, options);
      }
export type DeleteSlaCalendarMutationHookResult = ReturnType<typeof useDeleteSlaCalendarMutation>;
export type DeleteSlaCalendarMutationResult = Apollo.MutationResult<Types.DeleteSlaCalendarMutation>;
export type DeleteSlaCalendarMutationOptions = Apollo.BaseMutationOptions<Types.DeleteSlaCalendarMutation, Types.DeleteSlaCalendarMutationVariables>;
export const UpdateSlaCalendarDocument = gql`
    mutation UpdateSlaCalendar($updateSlaCalendar: CreateSlaCalendarInput!) @api(name: workspace) {
  updateSlaCalendar(updateSlaCalendar: $updateSlaCalendar) {
    id
  }
}
    `;
export type UpdateSlaCalendarMutationFn = Apollo.MutationFunction<Types.UpdateSlaCalendarMutation, Types.UpdateSlaCalendarMutationVariables>;

/**
 * __useUpdateSlaCalendarMutation__
 *
 * To run a mutation, you first call `useUpdateSlaCalendarMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSlaCalendarMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSlaCalendarMutation, { data, loading, error }] = useUpdateSlaCalendarMutation({
 *   variables: {
 *      updateSlaCalendar: // value for 'updateSlaCalendar'
 *   },
 * });
 */
export function useUpdateSlaCalendarMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSlaCalendarMutation, Types.UpdateSlaCalendarMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSlaCalendarMutation, Types.UpdateSlaCalendarMutationVariables>(UpdateSlaCalendarDocument, options);
      }
export type UpdateSlaCalendarMutationHookResult = ReturnType<typeof useUpdateSlaCalendarMutation>;
export type UpdateSlaCalendarMutationResult = Apollo.MutationResult<Types.UpdateSlaCalendarMutation>;
export type UpdateSlaCalendarMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSlaCalendarMutation, Types.UpdateSlaCalendarMutationVariables>;