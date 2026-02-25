import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSigningAuthoritiesDocument = gql`
    mutation CreateSigningAuthorities($input: [SigningAuthoritiesCreateInput!]!) @api(name: generalSite) {
  createSigningAuthorities(input: $input) {
    signingAuthorities {
      uid
      authorities
      Site {
        uid
      }
    }
  }
}
    `;
export type CreateSigningAuthoritiesMutationFn = Apollo.MutationFunction<Types.CreateSigningAuthoritiesMutation, Types.CreateSigningAuthoritiesMutationVariables>;

/**
 * __useCreateSigningAuthoritiesMutation__
 *
 * To run a mutation, you first call `useCreateSigningAuthoritiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSigningAuthoritiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSigningAuthoritiesMutation, { data, loading, error }] = useCreateSigningAuthoritiesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSigningAuthoritiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSigningAuthoritiesMutation, Types.CreateSigningAuthoritiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSigningAuthoritiesMutation, Types.CreateSigningAuthoritiesMutationVariables>(CreateSigningAuthoritiesDocument, options);
      }
export type CreateSigningAuthoritiesMutationHookResult = ReturnType<typeof useCreateSigningAuthoritiesMutation>;
export type CreateSigningAuthoritiesMutationResult = Apollo.MutationResult<Types.CreateSigningAuthoritiesMutation>;
export type CreateSigningAuthoritiesMutationOptions = Apollo.BaseMutationOptions<Types.CreateSigningAuthoritiesMutation, Types.CreateSigningAuthoritiesMutationVariables>;
export const UpdateSigningAuthoritiesDocument = gql`
    mutation UpdateSigningAuthorities($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput) @api(name: generalSite) {
  updateSigningAuthorities(where: $where, update: $update) {
    signingAuthorities {
      uid
      authorities
      VirtualEmployeeUsers {
        uid
        referenceId
        firstName
        lastName
        email
        name
        phone
        tag
        realm
        isDeleted
      }
    }
  }
}
    `;
export type UpdateSigningAuthoritiesMutationFn = Apollo.MutationFunction<Types.UpdateSigningAuthoritiesMutation, Types.UpdateSigningAuthoritiesMutationVariables>;

/**
 * __useUpdateSigningAuthoritiesMutation__
 *
 * To run a mutation, you first call `useUpdateSigningAuthoritiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSigningAuthoritiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSigningAuthoritiesMutation, { data, loading, error }] = useUpdateSigningAuthoritiesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateSigningAuthoritiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSigningAuthoritiesMutation, Types.UpdateSigningAuthoritiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSigningAuthoritiesMutation, Types.UpdateSigningAuthoritiesMutationVariables>(UpdateSigningAuthoritiesDocument, options);
      }
export type UpdateSigningAuthoritiesMutationHookResult = ReturnType<typeof useUpdateSigningAuthoritiesMutation>;
export type UpdateSigningAuthoritiesMutationResult = Apollo.MutationResult<Types.UpdateSigningAuthoritiesMutation>;
export type UpdateSigningAuthoritiesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSigningAuthoritiesMutation, Types.UpdateSigningAuthoritiesMutationVariables>;
export const DisconnectSigningVirtualUserDocument = gql`
    mutation DisconnectSigningVirtualUser($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput) @api(name: generalSite) {
  updateSigningAuthorities(where: $where, update: $update) {
    signingAuthorities {
      uid
      VirtualEmployeeUsers {
        uid
        referenceId
      }
      authorities
    }
  }
}
    `;
export type DisconnectSigningVirtualUserMutationFn = Apollo.MutationFunction<Types.DisconnectSigningVirtualUserMutation, Types.DisconnectSigningVirtualUserMutationVariables>;

/**
 * __useDisconnectSigningVirtualUserMutation__
 *
 * To run a mutation, you first call `useDisconnectSigningVirtualUserMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDisconnectSigningVirtualUserMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [disconnectSigningVirtualUserMutation, { data, loading, error }] = useDisconnectSigningVirtualUserMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useDisconnectSigningVirtualUserMutation(baseOptions?: Apollo.MutationHookOptions<Types.DisconnectSigningVirtualUserMutation, Types.DisconnectSigningVirtualUserMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DisconnectSigningVirtualUserMutation, Types.DisconnectSigningVirtualUserMutationVariables>(DisconnectSigningVirtualUserDocument, options);
      }
export type DisconnectSigningVirtualUserMutationHookResult = ReturnType<typeof useDisconnectSigningVirtualUserMutation>;
export type DisconnectSigningVirtualUserMutationResult = Apollo.MutationResult<Types.DisconnectSigningVirtualUserMutation>;
export type DisconnectSigningVirtualUserMutationOptions = Apollo.BaseMutationOptions<Types.DisconnectSigningVirtualUserMutation, Types.DisconnectSigningVirtualUserMutationVariables>;
export const ReorderSigningAuthoritiesDocument = gql`
    mutation ReorderSigningAuthorities($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput) @api(name: generalSite) {
  updateSigningAuthorities(where: $where, update: $update) {
    signingAuthorities {
      uid
      authorities
    }
  }
}
    `;
export type ReorderSigningAuthoritiesMutationFn = Apollo.MutationFunction<Types.ReorderSigningAuthoritiesMutation, Types.ReorderSigningAuthoritiesMutationVariables>;

/**
 * __useReorderSigningAuthoritiesMutation__
 *
 * To run a mutation, you first call `useReorderSigningAuthoritiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useReorderSigningAuthoritiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [reorderSigningAuthoritiesMutation, { data, loading, error }] = useReorderSigningAuthoritiesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useReorderSigningAuthoritiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.ReorderSigningAuthoritiesMutation, Types.ReorderSigningAuthoritiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.ReorderSigningAuthoritiesMutation, Types.ReorderSigningAuthoritiesMutationVariables>(ReorderSigningAuthoritiesDocument, options);
      }
export type ReorderSigningAuthoritiesMutationHookResult = ReturnType<typeof useReorderSigningAuthoritiesMutation>;
export type ReorderSigningAuthoritiesMutationResult = Apollo.MutationResult<Types.ReorderSigningAuthoritiesMutation>;
export type ReorderSigningAuthoritiesMutationOptions = Apollo.BaseMutationOptions<Types.ReorderSigningAuthoritiesMutation, Types.ReorderSigningAuthoritiesMutationVariables>;