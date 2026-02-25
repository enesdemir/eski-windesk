import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateEquationsDocument = gql`
    mutation CreateEquations($input: [EquationCreateInput!]!) @api(name: generalSite) {
  createEquations(input: $input) {
    equations {
      createdAt
      updatedAt
      name
      equation
      isDeleted
      isCanceled
      isActive
      minMaxMap
      tanent
      formulaType
    }
  }
}
    `;
export type CreateEquationsMutationFn = Apollo.MutationFunction<Types.CreateEquationsMutation, Types.CreateEquationsMutationVariables>;

/**
 * __useCreateEquationsMutation__
 *
 * To run a mutation, you first call `useCreateEquationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateEquationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createEquationsMutation, { data, loading, error }] = useCreateEquationsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateEquationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateEquationsMutation, Types.CreateEquationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateEquationsMutation, Types.CreateEquationsMutationVariables>(CreateEquationsDocument, options);
      }
export type CreateEquationsMutationHookResult = ReturnType<typeof useCreateEquationsMutation>;
export type CreateEquationsMutationResult = Apollo.MutationResult<Types.CreateEquationsMutation>;
export type CreateEquationsMutationOptions = Apollo.BaseMutationOptions<Types.CreateEquationsMutation, Types.CreateEquationsMutationVariables>;
export const UpdateEquationsDocument = gql`
    mutation UpdateEquations($where: EquationWhere, $update: EquationUpdateInput) @api(name: generalSite) {
  updateEquations(where: $where, update: $update) {
    equations {
      createdAt
      updatedAt
      name
      equation
      isDeleted
      isCanceled
      isActive
      minMaxMap
      tanent
      formulaType
    }
  }
}
    `;
export type UpdateEquationsMutationFn = Apollo.MutationFunction<Types.UpdateEquationsMutation, Types.UpdateEquationsMutationVariables>;

/**
 * __useUpdateEquationsMutation__
 *
 * To run a mutation, you first call `useUpdateEquationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateEquationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateEquationsMutation, { data, loading, error }] = useUpdateEquationsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateEquationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateEquationsMutation, Types.UpdateEquationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateEquationsMutation, Types.UpdateEquationsMutationVariables>(UpdateEquationsDocument, options);
      }
export type UpdateEquationsMutationHookResult = ReturnType<typeof useUpdateEquationsMutation>;
export type UpdateEquationsMutationResult = Apollo.MutationResult<Types.UpdateEquationsMutation>;
export type UpdateEquationsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateEquationsMutation, Types.UpdateEquationsMutationVariables>;