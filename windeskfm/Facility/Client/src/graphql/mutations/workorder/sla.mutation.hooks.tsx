import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSlaDocument = gql`
    mutation CreateSla($createSlaInput: CreateSlaInput!) @api(name: workspace) {
  createSla(createSlaInput: $createSlaInput) {
    name
    id
    key
  }
}
    `;
export type CreateSlaMutationFn = Apollo.MutationFunction<Types.CreateSlaMutation, Types.CreateSlaMutationVariables>;

/**
 * __useCreateSlaMutation__
 *
 * To run a mutation, you first call `useCreateSlaMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSlaMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSlaMutation, { data, loading, error }] = useCreateSlaMutation({
 *   variables: {
 *      createSlaInput: // value for 'createSlaInput'
 *   },
 * });
 */
export function useCreateSlaMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSlaMutation, Types.CreateSlaMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSlaMutation, Types.CreateSlaMutationVariables>(CreateSlaDocument, options);
      }
export type CreateSlaMutationHookResult = ReturnType<typeof useCreateSlaMutation>;
export type CreateSlaMutationResult = Apollo.MutationResult<Types.CreateSlaMutation>;
export type CreateSlaMutationOptions = Apollo.BaseMutationOptions<Types.CreateSlaMutation, Types.CreateSlaMutationVariables>;
export const UpdateSlaDocument = gql`
    mutation UpdateSla($updateSlaInput: UpdateSlaInput!) @api(name: workspace) {
  updateSla(updateSlaInput: $updateSlaInput) {
    id
    name
  }
}
    `;
export type UpdateSlaMutationFn = Apollo.MutationFunction<Types.UpdateSlaMutation, Types.UpdateSlaMutationVariables>;

/**
 * __useUpdateSlaMutation__
 *
 * To run a mutation, you first call `useUpdateSlaMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSlaMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSlaMutation, { data, loading, error }] = useUpdateSlaMutation({
 *   variables: {
 *      updateSlaInput: // value for 'updateSlaInput'
 *   },
 * });
 */
export function useUpdateSlaMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSlaMutation, Types.UpdateSlaMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSlaMutation, Types.UpdateSlaMutationVariables>(UpdateSlaDocument, options);
      }
export type UpdateSlaMutationHookResult = ReturnType<typeof useUpdateSlaMutation>;
export type UpdateSlaMutationResult = Apollo.MutationResult<Types.UpdateSlaMutation>;
export type UpdateSlaMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSlaMutation, Types.UpdateSlaMutationVariables>;
export const CreateSubSlaDocument = gql`
    mutation CreateSubSla($createSubSlaInput: [CreateSubSlaInput]!) @api(name: workspace) {
  createSubSla(createSubSlaInput: $createSubSlaInput) {
    id
    key
    name
    startState {
      id
      name
    }
    endState {
      id
      name
    }
    time
    parentOfSla {
      id
      name
    }
  }
}
    `;
export type CreateSubSlaMutationFn = Apollo.MutationFunction<Types.CreateSubSlaMutation, Types.CreateSubSlaMutationVariables>;

/**
 * __useCreateSubSlaMutation__
 *
 * To run a mutation, you first call `useCreateSubSlaMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSubSlaMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSubSlaMutation, { data, loading, error }] = useCreateSubSlaMutation({
 *   variables: {
 *      createSubSlaInput: // value for 'createSubSlaInput'
 *   },
 * });
 */
export function useCreateSubSlaMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSubSlaMutation, Types.CreateSubSlaMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSubSlaMutation, Types.CreateSubSlaMutationVariables>(CreateSubSlaDocument, options);
      }
export type CreateSubSlaMutationHookResult = ReturnType<typeof useCreateSubSlaMutation>;
export type CreateSubSlaMutationResult = Apollo.MutationResult<Types.CreateSubSlaMutation>;
export type CreateSubSlaMutationOptions = Apollo.BaseMutationOptions<Types.CreateSubSlaMutation, Types.CreateSubSlaMutationVariables>;
export const UpdateSubSlaDocument = gql`
    mutation UpdateSubSla($updateSubSlaInput: [UpdateSubSlaInput]!) @api(name: workspace) {
  updateSubSla(updateSubSlaInput: $updateSubSlaInput) {
    id
    name
  }
}
    `;
export type UpdateSubSlaMutationFn = Apollo.MutationFunction<Types.UpdateSubSlaMutation, Types.UpdateSubSlaMutationVariables>;

/**
 * __useUpdateSubSlaMutation__
 *
 * To run a mutation, you first call `useUpdateSubSlaMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSubSlaMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSubSlaMutation, { data, loading, error }] = useUpdateSubSlaMutation({
 *   variables: {
 *      updateSubSlaInput: // value for 'updateSubSlaInput'
 *   },
 * });
 */
export function useUpdateSubSlaMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSubSlaMutation, Types.UpdateSubSlaMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSubSlaMutation, Types.UpdateSubSlaMutationVariables>(UpdateSubSlaDocument, options);
      }
export type UpdateSubSlaMutationHookResult = ReturnType<typeof useUpdateSubSlaMutation>;
export type UpdateSubSlaMutationResult = Apollo.MutationResult<Types.UpdateSubSlaMutation>;
export type UpdateSubSlaMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSubSlaMutation, Types.UpdateSubSlaMutationVariables>;