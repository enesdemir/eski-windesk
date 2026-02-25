import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateExpenseDocument = gql`
    mutation CreateExpense($input: CreateExpenseInput) @api(name: site) {
  createExpense(input: $input) {
    data {
      amount
      category
      dueDate
      totalCost
    }
    message
    statusCode
    success
  }
}
    `;
export type CreateExpenseMutationFn = Apollo.MutationFunction<Types.CreateExpenseMutation, Types.CreateExpenseMutationVariables>;

/**
 * __useCreateExpenseMutation__
 *
 * To run a mutation, you first call `useCreateExpenseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateExpenseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createExpenseMutation, { data, loading, error }] = useCreateExpenseMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateExpenseMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateExpenseMutation, Types.CreateExpenseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateExpenseMutation, Types.CreateExpenseMutationVariables>(CreateExpenseDocument, options);
      }
export type CreateExpenseMutationHookResult = ReturnType<typeof useCreateExpenseMutation>;
export type CreateExpenseMutationResult = Apollo.MutationResult<Types.CreateExpenseMutation>;
export type CreateExpenseMutationOptions = Apollo.BaseMutationOptions<Types.CreateExpenseMutation, Types.CreateExpenseMutationVariables>;