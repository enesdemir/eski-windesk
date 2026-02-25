import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateDmn2sDocument = gql`
    mutation CreateDmn2s($input: [DMN2CreateInput!]!) @api(name: generalWorkspace) {
  createDmn2s(input: $input) {
    dmn2s {
      id
    }
  }
}
    `;
export type CreateDmn2sMutationFn = Apollo.MutationFunction<Types.CreateDmn2sMutation, Types.CreateDmn2sMutationVariables>;

/**
 * __useCreateDmn2sMutation__
 *
 * To run a mutation, you first call `useCreateDmn2sMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateDmn2sMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createDmn2sMutation, { data, loading, error }] = useCreateDmn2sMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateDmn2sMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateDmn2sMutation, Types.CreateDmn2sMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateDmn2sMutation, Types.CreateDmn2sMutationVariables>(CreateDmn2sDocument, options);
      }
export type CreateDmn2sMutationHookResult = ReturnType<typeof useCreateDmn2sMutation>;
export type CreateDmn2sMutationResult = Apollo.MutationResult<Types.CreateDmn2sMutation>;
export type CreateDmn2sMutationOptions = Apollo.BaseMutationOptions<Types.CreateDmn2sMutation, Types.CreateDmn2sMutationVariables>;
export const UpdateDmn2sDocument = gql`
    mutation UpdateDmn2s($where: DMN2Where, $update: DMN2UpdateInput) @api(name: generalWorkspace) {
  updateDmn2s(where: $where, update: $update) {
    dmn2s {
      name
    }
  }
}
    `;
export type UpdateDmn2sMutationFn = Apollo.MutationFunction<Types.UpdateDmn2sMutation, Types.UpdateDmn2sMutationVariables>;

/**
 * __useUpdateDmn2sMutation__
 *
 * To run a mutation, you first call `useUpdateDmn2sMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateDmn2sMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateDmn2sMutation, { data, loading, error }] = useUpdateDmn2sMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateDmn2sMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateDmn2sMutation, Types.UpdateDmn2sMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateDmn2sMutation, Types.UpdateDmn2sMutationVariables>(UpdateDmn2sDocument, options);
      }
export type UpdateDmn2sMutationHookResult = ReturnType<typeof useUpdateDmn2sMutation>;
export type UpdateDmn2sMutationResult = Apollo.MutationResult<Types.UpdateDmn2sMutation>;
export type UpdateDmn2sMutationOptions = Apollo.BaseMutationOptions<Types.UpdateDmn2sMutation, Types.UpdateDmn2sMutationVariables>;