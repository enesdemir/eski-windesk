import * as Types from '../../types/employee.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmployeeCreateDocument = gql`
    mutation EmployeeCreate($employeeInput: EmployeeInput) @api(name: employee) {
  employeeCreate(employeeInput: $employeeInput) {
    uid
    firstName
    firstName_ar
    lastName
    lastName_ar
    jobTitle
    jobTitle_ar
    tckn
    key
    pid
    pidOrder
    statuOfEmployee {
      code
    }
  }
}
    `;
export type EmployeeCreateMutationFn = Apollo.MutationFunction<Types.EmployeeCreateMutation, Types.EmployeeCreateMutationVariables>;

/**
 * __useEmployeeCreateMutation__
 *
 * To run a mutation, you first call `useEmployeeCreateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useEmployeeCreateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [employeeCreateMutation, { data, loading, error }] = useEmployeeCreateMutation({
 *   variables: {
 *      employeeInput: // value for 'employeeInput'
 *   },
 * });
 */
export function useEmployeeCreateMutation(baseOptions?: Apollo.MutationHookOptions<Types.EmployeeCreateMutation, Types.EmployeeCreateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.EmployeeCreateMutation, Types.EmployeeCreateMutationVariables>(EmployeeCreateDocument, options);
      }
export type EmployeeCreateMutationHookResult = ReturnType<typeof useEmployeeCreateMutation>;
export type EmployeeCreateMutationResult = Apollo.MutationResult<Types.EmployeeCreateMutation>;
export type EmployeeCreateMutationOptions = Apollo.BaseMutationOptions<Types.EmployeeCreateMutation, Types.EmployeeCreateMutationVariables>;
export const EmployeeUpdateDocument = gql`
    mutation EmployeeUpdate($employeeUpdatingInput: EmployeeUpdatingInput) @api(name: employee) {
  employeeUpdate(employeeUpdatingInput: $employeeUpdatingInput) {
    uid
    firstName
    firstName_ar
    lastName
    lastName_ar
    jobTitle
    jobTitle_ar
    pid
    company
    department
    email
    phone
    employeeCategoryStr
    tckn
    imageOfEmployee {
      url
    }
    key
  }
}
    `;
export type EmployeeUpdateMutationFn = Apollo.MutationFunction<Types.EmployeeUpdateMutation, Types.EmployeeUpdateMutationVariables>;

/**
 * __useEmployeeUpdateMutation__
 *
 * To run a mutation, you first call `useEmployeeUpdateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useEmployeeUpdateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [employeeUpdateMutation, { data, loading, error }] = useEmployeeUpdateMutation({
 *   variables: {
 *      employeeUpdatingInput: // value for 'employeeUpdatingInput'
 *   },
 * });
 */
export function useEmployeeUpdateMutation(baseOptions?: Apollo.MutationHookOptions<Types.EmployeeUpdateMutation, Types.EmployeeUpdateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.EmployeeUpdateMutation, Types.EmployeeUpdateMutationVariables>(EmployeeUpdateDocument, options);
      }
export type EmployeeUpdateMutationHookResult = ReturnType<typeof useEmployeeUpdateMutation>;
export type EmployeeUpdateMutationResult = Apollo.MutationResult<Types.EmployeeUpdateMutation>;
export type EmployeeUpdateMutationOptions = Apollo.BaseMutationOptions<Types.EmployeeUpdateMutation, Types.EmployeeUpdateMutationVariables>;
export const UpdateUserVirtualDocument = gql`
    mutation UpdateUserVirtual($userInput: UserInput) @api(name: employee) {
  updateUserVirtual(userInput: $userInput) {
    uid
  }
}
    `;
export type UpdateUserVirtualMutationFn = Apollo.MutationFunction<Types.UpdateUserVirtualMutation, Types.UpdateUserVirtualMutationVariables>;

/**
 * __useUpdateUserVirtualMutation__
 *
 * To run a mutation, you first call `useUpdateUserVirtualMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateUserVirtualMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateUserVirtualMutation, { data, loading, error }] = useUpdateUserVirtualMutation({
 *   variables: {
 *      userInput: // value for 'userInput'
 *   },
 * });
 */
export function useUpdateUserVirtualMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateUserVirtualMutation, Types.UpdateUserVirtualMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateUserVirtualMutation, Types.UpdateUserVirtualMutationVariables>(UpdateUserVirtualDocument, options);
      }
export type UpdateUserVirtualMutationHookResult = ReturnType<typeof useUpdateUserVirtualMutation>;
export type UpdateUserVirtualMutationResult = Apollo.MutationResult<Types.UpdateUserVirtualMutation>;
export type UpdateUserVirtualMutationOptions = Apollo.BaseMutationOptions<Types.UpdateUserVirtualMutation, Types.UpdateUserVirtualMutationVariables>;
export const CreateCardDocument = gql`
    mutation CreateCard($cardInput: CardInput) @api(name: employee) {
  createCard(cardInput: $cardInput) {
    uid
    cardNumber
    key
    pid
  }
}
    `;
export type CreateCardMutationFn = Apollo.MutationFunction<Types.CreateCardMutation, Types.CreateCardMutationVariables>;

/**
 * __useCreateCardMutation__
 *
 * To run a mutation, you first call `useCreateCardMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCardMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCardMutation, { data, loading, error }] = useCreateCardMutation({
 *   variables: {
 *      cardInput: // value for 'cardInput'
 *   },
 * });
 */
export function useCreateCardMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCardMutation, Types.CreateCardMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCardMutation, Types.CreateCardMutationVariables>(CreateCardDocument, options);
      }
export type CreateCardMutationHookResult = ReturnType<typeof useCreateCardMutation>;
export type CreateCardMutationResult = Apollo.MutationResult<Types.CreateCardMutation>;
export type CreateCardMutationOptions = Apollo.BaseMutationOptions<Types.CreateCardMutation, Types.CreateCardMutationVariables>;
export const UpdateCardDocument = gql`
    mutation UpdateCard($updateCardInput: UpdateCardInput) @api(name: employee) {
  updateCard(updateCardInput: $updateCardInput) {
    uid
    key
    createdAt
    updatedAt
    description
    isActive
    canDisplay
    isDeleted
    canDelete
    pid
    cardNumber
    tag
    deactivationReason
    usingOfEmployee {
      firstName
    }
  }
}
    `;
export type UpdateCardMutationFn = Apollo.MutationFunction<Types.UpdateCardMutation, Types.UpdateCardMutationVariables>;

/**
 * __useUpdateCardMutation__
 *
 * To run a mutation, you first call `useUpdateCardMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCardMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCardMutation, { data, loading, error }] = useUpdateCardMutation({
 *   variables: {
 *      updateCardInput: // value for 'updateCardInput'
 *   },
 * });
 */
export function useUpdateCardMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCardMutation, Types.UpdateCardMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCardMutation, Types.UpdateCardMutationVariables>(UpdateCardDocument, options);
      }
export type UpdateCardMutationHookResult = ReturnType<typeof useUpdateCardMutation>;
export type UpdateCardMutationResult = Apollo.MutationResult<Types.UpdateCardMutation>;
export type UpdateCardMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCardMutation, Types.UpdateCardMutationVariables>;