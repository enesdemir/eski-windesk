import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GenerateAccrualDocument = gql`
    mutation GenerateAccrual($input: AccrualInput) @api(name: site) {
  generateAccrual(input: $input) {
    message
  }
}
    `;
export type GenerateAccrualMutationFn = Apollo.MutationFunction<Types.GenerateAccrualMutation, Types.GenerateAccrualMutationVariables>;

/**
 * __useGenerateAccrualMutation__
 *
 * To run a mutation, you first call `useGenerateAccrualMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGenerateAccrualMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [generateAccrualMutation, { data, loading, error }] = useGenerateAccrualMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGenerateAccrualMutation(baseOptions?: Apollo.MutationHookOptions<Types.GenerateAccrualMutation, Types.GenerateAccrualMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.GenerateAccrualMutation, Types.GenerateAccrualMutationVariables>(GenerateAccrualDocument, options);
      }
export type GenerateAccrualMutationHookResult = ReturnType<typeof useGenerateAccrualMutation>;
export type GenerateAccrualMutationResult = Apollo.MutationResult<Types.GenerateAccrualMutation>;
export type GenerateAccrualMutationOptions = Apollo.BaseMutationOptions<Types.GenerateAccrualMutation, Types.GenerateAccrualMutationVariables>;
export const GenerateAccrualPdfDocument = gql`
    mutation GenerateAccrualPDF($input: AccrualPDFInput) @api(name: site) {
  generateAccrualPDF(input: $input) {
    message
  }
}
    `;
export type GenerateAccrualPdfMutationFn = Apollo.MutationFunction<Types.GenerateAccrualPdfMutation, Types.GenerateAccrualPdfMutationVariables>;

/**
 * __useGenerateAccrualPdfMutation__
 *
 * To run a mutation, you first call `useGenerateAccrualPdfMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGenerateAccrualPdfMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [generateAccrualPdfMutation, { data, loading, error }] = useGenerateAccrualPdfMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGenerateAccrualPdfMutation(baseOptions?: Apollo.MutationHookOptions<Types.GenerateAccrualPdfMutation, Types.GenerateAccrualPdfMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.GenerateAccrualPdfMutation, Types.GenerateAccrualPdfMutationVariables>(GenerateAccrualPdfDocument, options);
      }
export type GenerateAccrualPdfMutationHookResult = ReturnType<typeof useGenerateAccrualPdfMutation>;
export type GenerateAccrualPdfMutationResult = Apollo.MutationResult<Types.GenerateAccrualPdfMutation>;
export type GenerateAccrualPdfMutationOptions = Apollo.BaseMutationOptions<Types.GenerateAccrualPdfMutation, Types.GenerateAccrualPdfMutationVariables>;