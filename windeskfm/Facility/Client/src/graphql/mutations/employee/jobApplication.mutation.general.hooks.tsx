import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateApplicantDocument = gql`
    mutation CreateApplicant($input: [ApplicantCreateInput!]!) @api(name: generalEmployee) @api(name: generalEmployee) {
  createApplicants(input: $input) {
    applicants {
      applications {
        status
        uid
      }
    }
  }
}
    `;
export type CreateApplicantMutationFn = Apollo.MutationFunction<Types.CreateApplicantMutation, Types.CreateApplicantMutationVariables>;

/**
 * __useCreateApplicantMutation__
 *
 * To run a mutation, you first call `useCreateApplicantMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateApplicantMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createApplicantMutation, { data, loading, error }] = useCreateApplicantMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateApplicantMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateApplicantMutation, Types.CreateApplicantMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateApplicantMutation, Types.CreateApplicantMutationVariables>(CreateApplicantDocument, options);
      }
export type CreateApplicantMutationHookResult = ReturnType<typeof useCreateApplicantMutation>;
export type CreateApplicantMutationResult = Apollo.MutationResult<Types.CreateApplicantMutation>;
export type CreateApplicantMutationOptions = Apollo.BaseMutationOptions<Types.CreateApplicantMutation, Types.CreateApplicantMutationVariables>;
export const UpdateApplicationsDocument = gql`
    mutation UpdateApplications($where: ApplicationWhere, $update: ApplicationUpdateInput) @api(name: generalEmployee) {
  updateApplications(where: $where, update: $update) {
    applications {
      uid
      status
    }
  }
}
    `;
export type UpdateApplicationsMutationFn = Apollo.MutationFunction<Types.UpdateApplicationsMutation, Types.UpdateApplicationsMutationVariables>;

/**
 * __useUpdateApplicationsMutation__
 *
 * To run a mutation, you first call `useUpdateApplicationsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateApplicationsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateApplicationsMutation, { data, loading, error }] = useUpdateApplicationsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateApplicationsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateApplicationsMutation, Types.UpdateApplicationsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateApplicationsMutation, Types.UpdateApplicationsMutationVariables>(UpdateApplicationsDocument, options);
      }
export type UpdateApplicationsMutationHookResult = ReturnType<typeof useUpdateApplicationsMutation>;
export type UpdateApplicationsMutationResult = Apollo.MutationResult<Types.UpdateApplicationsMutation>;
export type UpdateApplicationsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateApplicationsMutation, Types.UpdateApplicationsMutationVariables>;