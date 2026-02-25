import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateBankAccountTypeDocument = gql`
    mutation CreateBankAccountType($input: [BankAccountTypeCreateInput!]!) @api(name: generalSite) {
  createBankAccountTypes(input: $input) {
    bankAccountTypes {
      name
    }
  }
}
    `;
export type CreateBankAccountTypeMutationFn = Apollo.MutationFunction<Types.CreateBankAccountTypeMutation, Types.CreateBankAccountTypeMutationVariables>;

/**
 * __useCreateBankAccountTypeMutation__
 *
 * To run a mutation, you first call `useCreateBankAccountTypeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateBankAccountTypeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createBankAccountTypeMutation, { data, loading, error }] = useCreateBankAccountTypeMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateBankAccountTypeMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateBankAccountTypeMutation, Types.CreateBankAccountTypeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateBankAccountTypeMutation, Types.CreateBankAccountTypeMutationVariables>(CreateBankAccountTypeDocument, options);
      }
export type CreateBankAccountTypeMutationHookResult = ReturnType<typeof useCreateBankAccountTypeMutation>;
export type CreateBankAccountTypeMutationResult = Apollo.MutationResult<Types.CreateBankAccountTypeMutation>;
export type CreateBankAccountTypeMutationOptions = Apollo.BaseMutationOptions<Types.CreateBankAccountTypeMutation, Types.CreateBankAccountTypeMutationVariables>;