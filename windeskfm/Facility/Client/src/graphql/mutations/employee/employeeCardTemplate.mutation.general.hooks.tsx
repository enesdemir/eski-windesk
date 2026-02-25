import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateEmployeeCardTemplatesDocument = gql`
    mutation CreateEmployeeCardTemplates($input: [EmployeeCardTemplateCreateInput!]!) @api(name: generalEmployee) {
  createEmployeeCardTemplates(input: $input) {
    employeeCardTemplates {
      uid
    }
  }
}
    `;
export type CreateEmployeeCardTemplatesMutationFn = Apollo.MutationFunction<Types.CreateEmployeeCardTemplatesMutation, Types.CreateEmployeeCardTemplatesMutationVariables>;

/**
 * __useCreateEmployeeCardTemplatesMutation__
 *
 * To run a mutation, you first call `useCreateEmployeeCardTemplatesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateEmployeeCardTemplatesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createEmployeeCardTemplatesMutation, { data, loading, error }] = useCreateEmployeeCardTemplatesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateEmployeeCardTemplatesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateEmployeeCardTemplatesMutation, Types.CreateEmployeeCardTemplatesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateEmployeeCardTemplatesMutation, Types.CreateEmployeeCardTemplatesMutationVariables>(CreateEmployeeCardTemplatesDocument, options);
      }
export type CreateEmployeeCardTemplatesMutationHookResult = ReturnType<typeof useCreateEmployeeCardTemplatesMutation>;
export type CreateEmployeeCardTemplatesMutationResult = Apollo.MutationResult<Types.CreateEmployeeCardTemplatesMutation>;
export type CreateEmployeeCardTemplatesMutationOptions = Apollo.BaseMutationOptions<Types.CreateEmployeeCardTemplatesMutation, Types.CreateEmployeeCardTemplatesMutationVariables>;
export const UpdateEmployeeCardTemplatesDocument = gql`
    mutation UpdateEmployeeCardTemplates($where: EmployeeCardTemplateWhere, $update: EmployeeCardTemplateUpdateInput) @api(name: generalEmployee) {
  updateEmployeeCardTemplates(where: $where, update: $update) {
    employeeCardTemplates {
      templateSchema
      name
      uid
      isDeleted
      BackgroundImage {
        url
      }
    }
  }
}
    `;
export type UpdateEmployeeCardTemplatesMutationFn = Apollo.MutationFunction<Types.UpdateEmployeeCardTemplatesMutation, Types.UpdateEmployeeCardTemplatesMutationVariables>;

/**
 * __useUpdateEmployeeCardTemplatesMutation__
 *
 * To run a mutation, you first call `useUpdateEmployeeCardTemplatesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateEmployeeCardTemplatesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateEmployeeCardTemplatesMutation, { data, loading, error }] = useUpdateEmployeeCardTemplatesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateEmployeeCardTemplatesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateEmployeeCardTemplatesMutation, Types.UpdateEmployeeCardTemplatesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateEmployeeCardTemplatesMutation, Types.UpdateEmployeeCardTemplatesMutationVariables>(UpdateEmployeeCardTemplatesDocument, options);
      }
export type UpdateEmployeeCardTemplatesMutationHookResult = ReturnType<typeof useUpdateEmployeeCardTemplatesMutation>;
export type UpdateEmployeeCardTemplatesMutationResult = Apollo.MutationResult<Types.UpdateEmployeeCardTemplatesMutation>;
export type UpdateEmployeeCardTemplatesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateEmployeeCardTemplatesMutation, Types.UpdateEmployeeCardTemplatesMutationVariables>;