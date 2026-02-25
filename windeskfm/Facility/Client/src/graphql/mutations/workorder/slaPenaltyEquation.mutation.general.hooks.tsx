import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSlaPenaltyEquationsDocument = gql`
    mutation CreateSlaPenaltyEquations($input: [SLAPenaltyEquationCreateInput!]!) @api(name: generalWorkspace) {
  createSlaPenaltyEquations(input: $input) {
    slaPenaltyEquations {
      name
      formulaType
      isDeleted
      isCanceled
      id
      equation
    }
  }
}
    `;
export type CreateSlaPenaltyEquationsMutationFn = Apollo.MutationFunction<Types.CreateSlaPenaltyEquationsMutation, Types.CreateSlaPenaltyEquationsMutationVariables>;

/**
 * __useCreateSlaPenaltyEquationsMutation__
 *
 * To run a mutation, you first call `useCreateSlaPenaltyEquationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSlaPenaltyEquationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSlaPenaltyEquationsMutation, { data, loading, error }] = useCreateSlaPenaltyEquationsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSlaPenaltyEquationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSlaPenaltyEquationsMutation, Types.CreateSlaPenaltyEquationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSlaPenaltyEquationsMutation, Types.CreateSlaPenaltyEquationsMutationVariables>(CreateSlaPenaltyEquationsDocument, options);
      }
export type CreateSlaPenaltyEquationsMutationHookResult = ReturnType<typeof useCreateSlaPenaltyEquationsMutation>;
export type CreateSlaPenaltyEquationsMutationResult = Apollo.MutationResult<Types.CreateSlaPenaltyEquationsMutation>;
export type CreateSlaPenaltyEquationsMutationOptions = Apollo.BaseMutationOptions<Types.CreateSlaPenaltyEquationsMutation, Types.CreateSlaPenaltyEquationsMutationVariables>;
export const UpdateSlaPenaltyEquationsDocument = gql`
    mutation UpdateSlaPenaltyEquations($where: SLAPenaltyEquationWhere, $update: SLAPenaltyEquationUpdateInput) @api(name: generalWorkspace) {
  updateSlaPenaltyEquations(where: $where, update: $update) {
    slaPenaltyEquations {
      id
      name
      formulaType
      equation
      isDeleted
      isCanceled
    }
  }
}
    `;
export type UpdateSlaPenaltyEquationsMutationFn = Apollo.MutationFunction<Types.UpdateSlaPenaltyEquationsMutation, Types.UpdateSlaPenaltyEquationsMutationVariables>;

/**
 * __useUpdateSlaPenaltyEquationsMutation__
 *
 * To run a mutation, you first call `useUpdateSlaPenaltyEquationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSlaPenaltyEquationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSlaPenaltyEquationsMutation, { data, loading, error }] = useUpdateSlaPenaltyEquationsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateSlaPenaltyEquationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSlaPenaltyEquationsMutation, Types.UpdateSlaPenaltyEquationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSlaPenaltyEquationsMutation, Types.UpdateSlaPenaltyEquationsMutationVariables>(UpdateSlaPenaltyEquationsDocument, options);
      }
export type UpdateSlaPenaltyEquationsMutationHookResult = ReturnType<typeof useUpdateSlaPenaltyEquationsMutation>;
export type UpdateSlaPenaltyEquationsMutationResult = Apollo.MutationResult<Types.UpdateSlaPenaltyEquationsMutation>;
export type UpdateSlaPenaltyEquationsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSlaPenaltyEquationsMutation, Types.UpdateSlaPenaltyEquationsMutationVariables>;