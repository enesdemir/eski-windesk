import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AddUserDocument = gql`
    mutation AddUser($addUserInput: UserInput) @api(name: user) {
  AddUser(addUserInput: $addUserInput) {
    uid
    username
    firstName
    lastName
    email
    phone
    jobTitle
    tag
    company
    department
    isActive
    referenceId
  }
}
    `;
export type AddUserMutationFn = Apollo.MutationFunction<Types.AddUserMutation, Types.AddUserMutationVariables>;

/**
 * __useAddUserMutation__
 *
 * To run a mutation, you first call `useAddUserMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddUserMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addUserMutation, { data, loading, error }] = useAddUserMutation({
 *   variables: {
 *      addUserInput: // value for 'addUserInput'
 *   },
 * });
 */
export function useAddUserMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddUserMutation, Types.AddUserMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddUserMutation, Types.AddUserMutationVariables>(AddUserDocument, options);
      }
export type AddUserMutationHookResult = ReturnType<typeof useAddUserMutation>;
export type AddUserMutationResult = Apollo.MutationResult<Types.AddUserMutation>;
export type AddUserMutationOptions = Apollo.BaseMutationOptions<Types.AddUserMutation, Types.AddUserMutationVariables>;
export const AddEmployeeVirtualDocument = gql`
    mutation AddEmployeeVirtual($addEmployeeInput: EmployeeInput) @api(name: user) {
  AddEmployeeVirtual(addEmployeeInput: $addEmployeeInput) {
    uid
  }
}
    `;
export type AddEmployeeVirtualMutationFn = Apollo.MutationFunction<Types.AddEmployeeVirtualMutation, Types.AddEmployeeVirtualMutationVariables>;

/**
 * __useAddEmployeeVirtualMutation__
 *
 * To run a mutation, you first call `useAddEmployeeVirtualMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddEmployeeVirtualMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addEmployeeVirtualMutation, { data, loading, error }] = useAddEmployeeVirtualMutation({
 *   variables: {
 *      addEmployeeInput: // value for 'addEmployeeInput'
 *   },
 * });
 */
export function useAddEmployeeVirtualMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddEmployeeVirtualMutation, Types.AddEmployeeVirtualMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddEmployeeVirtualMutation, Types.AddEmployeeVirtualMutationVariables>(AddEmployeeVirtualDocument, options);
      }
export type AddEmployeeVirtualMutationHookResult = ReturnType<typeof useAddEmployeeVirtualMutation>;
export type AddEmployeeVirtualMutationResult = Apollo.MutationResult<Types.AddEmployeeVirtualMutation>;
export type AddEmployeeVirtualMutationOptions = Apollo.BaseMutationOptions<Types.AddEmployeeVirtualMutation, Types.AddEmployeeVirtualMutationVariables>;