import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateUserDetailsDocument = gql`
    mutation UpdateUserDetails($userId: String, $updateUserInput: UserInput) @api(name: user) {
  UpdateUserDetails(userId: $userId, updateUserInput: $updateUserInput) {
    uid
    labels
    properties {
      username
      firstName
      lastName
      email
      phone
      company
      department
      jobTitle
      tag
      imageUrl
      referenceId
    }
  }
}
    `;
export type UpdateUserDetailsMutationFn = Apollo.MutationFunction<Types.UpdateUserDetailsMutation, Types.UpdateUserDetailsMutationVariables>;

/**
 * __useUpdateUserDetailsMutation__
 *
 * To run a mutation, you first call `useUpdateUserDetailsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateUserDetailsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateUserDetailsMutation, { data, loading, error }] = useUpdateUserDetailsMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *      updateUserInput: // value for 'updateUserInput'
 *   },
 * });
 */
export function useUpdateUserDetailsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateUserDetailsMutation, Types.UpdateUserDetailsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateUserDetailsMutation, Types.UpdateUserDetailsMutationVariables>(UpdateUserDetailsDocument, options);
      }
export type UpdateUserDetailsMutationHookResult = ReturnType<typeof useUpdateUserDetailsMutation>;
export type UpdateUserDetailsMutationResult = Apollo.MutationResult<Types.UpdateUserDetailsMutation>;
export type UpdateUserDetailsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateUserDetailsMutation, Types.UpdateUserDetailsMutationVariables>;
export const MutationDocument = gql`
    mutation Mutation($sessionId: ID) @api(name: user) {
  DeleteUserSession(sessionId: $sessionId) {
    uid
    username
    userId
    ipAddress
    start
    lastAccess
  }
}
    `;
export type MutationMutationFn = Apollo.MutationFunction<Types.MutationMutation, Types.MutationMutationVariables>;

/**
 * __useMutationMutation__
 *
 * To run a mutation, you first call `useMutationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useMutationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [mutationMutation, { data, loading, error }] = useMutationMutation({
 *   variables: {
 *      sessionId: // value for 'sessionId'
 *   },
 * });
 */
export function useMutationMutation(baseOptions?: Apollo.MutationHookOptions<Types.MutationMutation, Types.MutationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.MutationMutation, Types.MutationMutationVariables>(MutationDocument, options);
      }
export type MutationMutationHookResult = ReturnType<typeof useMutationMutation>;
export type MutationMutationResult = Apollo.MutationResult<Types.MutationMutation>;
export type MutationMutationOptions = Apollo.BaseMutationOptions<Types.MutationMutation, Types.MutationMutationVariables>;