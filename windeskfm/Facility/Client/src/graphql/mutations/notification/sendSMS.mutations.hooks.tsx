import * as Types from '../../types/notification.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SendSmsDocument = gql`
    mutation SendSms($input: SendSmsInput!) @api(name: notification) {
  sendSms(input: $input) {
    message
    result {
      message
      status
    }
    statusCode
    success
  }
}
    `;
export type SendSmsMutationFn = Apollo.MutationFunction<Types.SendSmsMutation, Types.SendSmsMutationVariables>;

/**
 * __useSendSmsMutation__
 *
 * To run a mutation, you first call `useSendSmsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSendSmsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [sendSmsMutation, { data, loading, error }] = useSendSmsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useSendSmsMutation(baseOptions?: Apollo.MutationHookOptions<Types.SendSmsMutation, Types.SendSmsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SendSmsMutation, Types.SendSmsMutationVariables>(SendSmsDocument, options);
      }
export type SendSmsMutationHookResult = ReturnType<typeof useSendSmsMutation>;
export type SendSmsMutationResult = Apollo.MutationResult<Types.SendSmsMutation>;
export type SendSmsMutationOptions = Apollo.BaseMutationOptions<Types.SendSmsMutation, Types.SendSmsMutationVariables>;