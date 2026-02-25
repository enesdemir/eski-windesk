import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateFinanceSettingsDocument = gql`
    mutation CreateFinanceSettings($input: [FinanceSettingCreateInput!]!) @api(name: generalSite) {
  createFinanceSettings(input: $input) {
    __typename
  }
}
    `;
export type CreateFinanceSettingsMutationFn = Apollo.MutationFunction<Types.CreateFinanceSettingsMutation, Types.CreateFinanceSettingsMutationVariables>;

/**
 * __useCreateFinanceSettingsMutation__
 *
 * To run a mutation, you first call `useCreateFinanceSettingsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateFinanceSettingsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createFinanceSettingsMutation, { data, loading, error }] = useCreateFinanceSettingsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateFinanceSettingsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateFinanceSettingsMutation, Types.CreateFinanceSettingsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateFinanceSettingsMutation, Types.CreateFinanceSettingsMutationVariables>(CreateFinanceSettingsDocument, options);
      }
export type CreateFinanceSettingsMutationHookResult = ReturnType<typeof useCreateFinanceSettingsMutation>;
export type CreateFinanceSettingsMutationResult = Apollo.MutationResult<Types.CreateFinanceSettingsMutation>;
export type CreateFinanceSettingsMutationOptions = Apollo.BaseMutationOptions<Types.CreateFinanceSettingsMutation, Types.CreateFinanceSettingsMutationVariables>;
export const UpdateFinanceSettingsDocument = gql`
    mutation UpdateFinanceSettings($where: FinanceSettingWhere, $update: FinanceSettingUpdateInput) @api(name: generalSite) {
  updateFinanceSettings(where: $where, update: $update) {
    __typename
  }
}
    `;
export type UpdateFinanceSettingsMutationFn = Apollo.MutationFunction<Types.UpdateFinanceSettingsMutation, Types.UpdateFinanceSettingsMutationVariables>;

/**
 * __useUpdateFinanceSettingsMutation__
 *
 * To run a mutation, you first call `useUpdateFinanceSettingsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateFinanceSettingsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateFinanceSettingsMutation, { data, loading, error }] = useUpdateFinanceSettingsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateFinanceSettingsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateFinanceSettingsMutation, Types.UpdateFinanceSettingsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateFinanceSettingsMutation, Types.UpdateFinanceSettingsMutationVariables>(UpdateFinanceSettingsDocument, options);
      }
export type UpdateFinanceSettingsMutationHookResult = ReturnType<typeof useUpdateFinanceSettingsMutation>;
export type UpdateFinanceSettingsMutationResult = Apollo.MutationResult<Types.UpdateFinanceSettingsMutation>;
export type UpdateFinanceSettingsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateFinanceSettingsMutation, Types.UpdateFinanceSettingsMutationVariables>;
export const CreateHumanResourcesSettingsDocument = gql`
    mutation CreateHumanResourcesSettings($input: [HumanResourcesSettingCreateInput!]!) @api(name: generalSite) {
  createHumanResourcesSettings(input: $input) {
    __typename
  }
}
    `;
export type CreateHumanResourcesSettingsMutationFn = Apollo.MutationFunction<Types.CreateHumanResourcesSettingsMutation, Types.CreateHumanResourcesSettingsMutationVariables>;

/**
 * __useCreateHumanResourcesSettingsMutation__
 *
 * To run a mutation, you first call `useCreateHumanResourcesSettingsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateHumanResourcesSettingsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createHumanResourcesSettingsMutation, { data, loading, error }] = useCreateHumanResourcesSettingsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateHumanResourcesSettingsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateHumanResourcesSettingsMutation, Types.CreateHumanResourcesSettingsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateHumanResourcesSettingsMutation, Types.CreateHumanResourcesSettingsMutationVariables>(CreateHumanResourcesSettingsDocument, options);
      }
export type CreateHumanResourcesSettingsMutationHookResult = ReturnType<typeof useCreateHumanResourcesSettingsMutation>;
export type CreateHumanResourcesSettingsMutationResult = Apollo.MutationResult<Types.CreateHumanResourcesSettingsMutation>;
export type CreateHumanResourcesSettingsMutationOptions = Apollo.BaseMutationOptions<Types.CreateHumanResourcesSettingsMutation, Types.CreateHumanResourcesSettingsMutationVariables>;
export const UpdateHumanResourcesSettingsDocument = gql`
    mutation UpdateHumanResourcesSettings($update: HumanResourcesSettingUpdateInput, $where: HumanResourcesSettingWhere) @api(name: generalSite) {
  updateHumanResourcesSettings(update: $update, where: $where) {
    __typename
  }
}
    `;
export type UpdateHumanResourcesSettingsMutationFn = Apollo.MutationFunction<Types.UpdateHumanResourcesSettingsMutation, Types.UpdateHumanResourcesSettingsMutationVariables>;

/**
 * __useUpdateHumanResourcesSettingsMutation__
 *
 * To run a mutation, you first call `useUpdateHumanResourcesSettingsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateHumanResourcesSettingsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateHumanResourcesSettingsMutation, { data, loading, error }] = useUpdateHumanResourcesSettingsMutation({
 *   variables: {
 *      update: // value for 'update'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useUpdateHumanResourcesSettingsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateHumanResourcesSettingsMutation, Types.UpdateHumanResourcesSettingsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateHumanResourcesSettingsMutation, Types.UpdateHumanResourcesSettingsMutationVariables>(UpdateHumanResourcesSettingsDocument, options);
      }
export type UpdateHumanResourcesSettingsMutationHookResult = ReturnType<typeof useUpdateHumanResourcesSettingsMutation>;
export type UpdateHumanResourcesSettingsMutationResult = Apollo.MutationResult<Types.UpdateHumanResourcesSettingsMutation>;
export type UpdateHumanResourcesSettingsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateHumanResourcesSettingsMutation, Types.UpdateHumanResourcesSettingsMutationVariables>;