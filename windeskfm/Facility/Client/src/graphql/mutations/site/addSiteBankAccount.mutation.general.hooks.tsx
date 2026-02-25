import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSiteBankAccountDocument = gql`
    mutation CreateSiteBankAccount($input: [BankAccountCreateInput!]!) @api(name: generalSite) {
  createBankAccounts(input: $input) {
    bankAccounts {
      bankName
      accountName
    }
  }
}
    `;
export type CreateSiteBankAccountMutationFn = Apollo.MutationFunction<Types.CreateSiteBankAccountMutation, Types.CreateSiteBankAccountMutationVariables>;

/**
 * __useCreateSiteBankAccountMutation__
 *
 * To run a mutation, you first call `useCreateSiteBankAccountMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSiteBankAccountMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSiteBankAccountMutation, { data, loading, error }] = useCreateSiteBankAccountMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSiteBankAccountMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSiteBankAccountMutation, Types.CreateSiteBankAccountMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSiteBankAccountMutation, Types.CreateSiteBankAccountMutationVariables>(CreateSiteBankAccountDocument, options);
      }
export type CreateSiteBankAccountMutationHookResult = ReturnType<typeof useCreateSiteBankAccountMutation>;
export type CreateSiteBankAccountMutationResult = Apollo.MutationResult<Types.CreateSiteBankAccountMutation>;
export type CreateSiteBankAccountMutationOptions = Apollo.BaseMutationOptions<Types.CreateSiteBankAccountMutation, Types.CreateSiteBankAccountMutationVariables>;