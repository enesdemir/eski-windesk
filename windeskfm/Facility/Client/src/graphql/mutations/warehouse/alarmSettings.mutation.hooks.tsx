import * as Types from '../../types/warehouse.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateAlarmSettingDocument = gql`
    mutation CreateAlarmSetting($input: CreateAlarmSettingInput) @api(name: warehouse) {
  createAlarmSetting(input: $input) {
    data {
      emailFlag
      smsFlag
      notificationFlag
      thresholdType
      emailUserUids
      smsUserUids
      notificationUserUids
      StockThresholdUID
    }
    message
    statusCode
    success
  }
}
    `;
export type CreateAlarmSettingMutationFn = Apollo.MutationFunction<Types.CreateAlarmSettingMutation, Types.CreateAlarmSettingMutationVariables>;

/**
 * __useCreateAlarmSettingMutation__
 *
 * To run a mutation, you first call `useCreateAlarmSettingMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateAlarmSettingMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createAlarmSettingMutation, { data, loading, error }] = useCreateAlarmSettingMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateAlarmSettingMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateAlarmSettingMutation, Types.CreateAlarmSettingMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateAlarmSettingMutation, Types.CreateAlarmSettingMutationVariables>(CreateAlarmSettingDocument, options);
      }
export type CreateAlarmSettingMutationHookResult = ReturnType<typeof useCreateAlarmSettingMutation>;
export type CreateAlarmSettingMutationResult = Apollo.MutationResult<Types.CreateAlarmSettingMutation>;
export type CreateAlarmSettingMutationOptions = Apollo.BaseMutationOptions<Types.CreateAlarmSettingMutation, Types.CreateAlarmSettingMutationVariables>;