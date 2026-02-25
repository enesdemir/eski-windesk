import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateEmployeeCompaniesDocument = gql`
    mutation CreateEmployeeCompanies($input: [CompanyCreateInput!]!) @api(name: generalEmployee) {
  createCompanies(input: $input) {
    info {
      nodesCreated
    }
    companies {
      uid
      name
    }
  }
}
    `;
export type CreateEmployeeCompaniesMutationFn = Apollo.MutationFunction<Types.CreateEmployeeCompaniesMutation, Types.CreateEmployeeCompaniesMutationVariables>;

/**
 * __useCreateEmployeeCompaniesMutation__
 *
 * To run a mutation, you first call `useCreateEmployeeCompaniesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateEmployeeCompaniesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createEmployeeCompaniesMutation, { data, loading, error }] = useCreateEmployeeCompaniesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateEmployeeCompaniesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateEmployeeCompaniesMutation, Types.CreateEmployeeCompaniesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateEmployeeCompaniesMutation, Types.CreateEmployeeCompaniesMutationVariables>(CreateEmployeeCompaniesDocument, options);
      }
export type CreateEmployeeCompaniesMutationHookResult = ReturnType<typeof useCreateEmployeeCompaniesMutation>;
export type CreateEmployeeCompaniesMutationResult = Apollo.MutationResult<Types.CreateEmployeeCompaniesMutation>;
export type CreateEmployeeCompaniesMutationOptions = Apollo.BaseMutationOptions<Types.CreateEmployeeCompaniesMutation, Types.CreateEmployeeCompaniesMutationVariables>;
export const UpdateEmployeeCompaniesDocument = gql`
    mutation UpdateEmployeeCompanies($where: CompanyWhere, $update: CompanyUpdateInput) @api(name: generalEmployee) {
  updateCompanies(where: $where, update: $update) {
    companies {
      uid
      name
      isDeleted
      Logo {
        uid
        url
      }
    }
  }
}
    `;
export type UpdateEmployeeCompaniesMutationFn = Apollo.MutationFunction<Types.UpdateEmployeeCompaniesMutation, Types.UpdateEmployeeCompaniesMutationVariables>;

/**
 * __useUpdateEmployeeCompaniesMutation__
 *
 * To run a mutation, you first call `useUpdateEmployeeCompaniesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateEmployeeCompaniesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateEmployeeCompaniesMutation, { data, loading, error }] = useUpdateEmployeeCompaniesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateEmployeeCompaniesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateEmployeeCompaniesMutation, Types.UpdateEmployeeCompaniesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateEmployeeCompaniesMutation, Types.UpdateEmployeeCompaniesMutationVariables>(UpdateEmployeeCompaniesDocument, options);
      }
export type UpdateEmployeeCompaniesMutationHookResult = ReturnType<typeof useUpdateEmployeeCompaniesMutation>;
export type UpdateEmployeeCompaniesMutationResult = Apollo.MutationResult<Types.UpdateEmployeeCompaniesMutation>;
export type UpdateEmployeeCompaniesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateEmployeeCompaniesMutation, Types.UpdateEmployeeCompaniesMutationVariables>;
export const SoftDeleteEmployeeCompanyDocument = gql`
    mutation SoftDeleteEmployeeCompany($where: CompanyWhere) @api(name: generalEmployee) {
  updateCompanies(where: $where, update: {isDeleted: true}) {
    companies {
      uid
      name
      isDeleted
    }
  }
}
    `;
export type SoftDeleteEmployeeCompanyMutationFn = Apollo.MutationFunction<Types.SoftDeleteEmployeeCompanyMutation, Types.SoftDeleteEmployeeCompanyMutationVariables>;

/**
 * __useSoftDeleteEmployeeCompanyMutation__
 *
 * To run a mutation, you first call `useSoftDeleteEmployeeCompanyMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSoftDeleteEmployeeCompanyMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [softDeleteEmployeeCompanyMutation, { data, loading, error }] = useSoftDeleteEmployeeCompanyMutation({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSoftDeleteEmployeeCompanyMutation(baseOptions?: Apollo.MutationHookOptions<Types.SoftDeleteEmployeeCompanyMutation, Types.SoftDeleteEmployeeCompanyMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SoftDeleteEmployeeCompanyMutation, Types.SoftDeleteEmployeeCompanyMutationVariables>(SoftDeleteEmployeeCompanyDocument, options);
      }
export type SoftDeleteEmployeeCompanyMutationHookResult = ReturnType<typeof useSoftDeleteEmployeeCompanyMutation>;
export type SoftDeleteEmployeeCompanyMutationResult = Apollo.MutationResult<Types.SoftDeleteEmployeeCompanyMutation>;
export type SoftDeleteEmployeeCompanyMutationOptions = Apollo.BaseMutationOptions<Types.SoftDeleteEmployeeCompanyMutation, Types.SoftDeleteEmployeeCompanyMutationVariables>;