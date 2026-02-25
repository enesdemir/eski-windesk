import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateBoardMembersDocument = gql`
    mutation CreateBoardMembers($input: [BoardMembersCreateInput!]!) @api(name: generalSite) {
  createBoardMembers(input: $input) {
    info {
      nodesCreated
    }
  }
}
    `;
export type CreateBoardMembersMutationFn = Apollo.MutationFunction<Types.CreateBoardMembersMutation, Types.CreateBoardMembersMutationVariables>;

/**
 * __useCreateBoardMembersMutation__
 *
 * To run a mutation, you first call `useCreateBoardMembersMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateBoardMembersMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createBoardMembersMutation, { data, loading, error }] = useCreateBoardMembersMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateBoardMembersMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateBoardMembersMutation, Types.CreateBoardMembersMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateBoardMembersMutation, Types.CreateBoardMembersMutationVariables>(CreateBoardMembersDocument, options);
      }
export type CreateBoardMembersMutationHookResult = ReturnType<typeof useCreateBoardMembersMutation>;
export type CreateBoardMembersMutationResult = Apollo.MutationResult<Types.CreateBoardMembersMutation>;
export type CreateBoardMembersMutationOptions = Apollo.BaseMutationOptions<Types.CreateBoardMembersMutation, Types.CreateBoardMembersMutationVariables>;
export const UpdateBoardMembersDocument = gql`
    mutation UpdateBoardMembers($where: BoardMembersWhere, $update: BoardMembersUpdateInput) @api(name: generalSite) {
  updateBoardMembers(where: $where, update: $update) {
    boardMembers {
      VirtualEmployeeUsers {
        email
        firstName
        isDeleted
        lastName
        name
        phone
        realm
        referenceId
        tag
        trId
        uid
      }
    }
  }
}
    `;
export type UpdateBoardMembersMutationFn = Apollo.MutationFunction<Types.UpdateBoardMembersMutation, Types.UpdateBoardMembersMutationVariables>;

/**
 * __useUpdateBoardMembersMutation__
 *
 * To run a mutation, you first call `useUpdateBoardMembersMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBoardMembersMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBoardMembersMutation, { data, loading, error }] = useUpdateBoardMembersMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateBoardMembersMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateBoardMembersMutation, Types.UpdateBoardMembersMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateBoardMembersMutation, Types.UpdateBoardMembersMutationVariables>(UpdateBoardMembersDocument, options);
      }
export type UpdateBoardMembersMutationHookResult = ReturnType<typeof useUpdateBoardMembersMutation>;
export type UpdateBoardMembersMutationResult = Apollo.MutationResult<Types.UpdateBoardMembersMutation>;
export type UpdateBoardMembersMutationOptions = Apollo.BaseMutationOptions<Types.UpdateBoardMembersMutation, Types.UpdateBoardMembersMutationVariables>;
export const CreateCentralPersonnelAuthoritiesDocument = gql`
    mutation CreateCentralPersonnelAuthorities($input: [CentralPersonnelAuthoritiesCreateInput!]!) @api(name: generalSite) {
  createCentralPersonnelAuthorities(input: $input) {
    info {
      nodesCreated
    }
  }
}
    `;
export type CreateCentralPersonnelAuthoritiesMutationFn = Apollo.MutationFunction<Types.CreateCentralPersonnelAuthoritiesMutation, Types.CreateCentralPersonnelAuthoritiesMutationVariables>;

/**
 * __useCreateCentralPersonnelAuthoritiesMutation__
 *
 * To run a mutation, you first call `useCreateCentralPersonnelAuthoritiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCentralPersonnelAuthoritiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCentralPersonnelAuthoritiesMutation, { data, loading, error }] = useCreateCentralPersonnelAuthoritiesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateCentralPersonnelAuthoritiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCentralPersonnelAuthoritiesMutation, Types.CreateCentralPersonnelAuthoritiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCentralPersonnelAuthoritiesMutation, Types.CreateCentralPersonnelAuthoritiesMutationVariables>(CreateCentralPersonnelAuthoritiesDocument, options);
      }
export type CreateCentralPersonnelAuthoritiesMutationHookResult = ReturnType<typeof useCreateCentralPersonnelAuthoritiesMutation>;
export type CreateCentralPersonnelAuthoritiesMutationResult = Apollo.MutationResult<Types.CreateCentralPersonnelAuthoritiesMutation>;
export type CreateCentralPersonnelAuthoritiesMutationOptions = Apollo.BaseMutationOptions<Types.CreateCentralPersonnelAuthoritiesMutation, Types.CreateCentralPersonnelAuthoritiesMutationVariables>;
export const UpdateCentralPersonnelAuthoritiesDocument = gql`
    mutation UpdateCentralPersonnelAuthorities($where: CentralPersonnelAuthoritiesWhere, $update: CentralPersonnelAuthoritiesUpdateInput) @api(name: generalSite) {
  updateCentralPersonnelAuthorities(where: $where, update: $update) {
    centralPersonnelAuthorities {
      VirtualEmployeeUsers {
        email
        firstName
        isDeleted
        lastName
        name
        phone
        realm
        referenceId
        tag
        trId
        uid
      }
    }
  }
}
    `;
export type UpdateCentralPersonnelAuthoritiesMutationFn = Apollo.MutationFunction<Types.UpdateCentralPersonnelAuthoritiesMutation, Types.UpdateCentralPersonnelAuthoritiesMutationVariables>;

/**
 * __useUpdateCentralPersonnelAuthoritiesMutation__
 *
 * To run a mutation, you first call `useUpdateCentralPersonnelAuthoritiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCentralPersonnelAuthoritiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCentralPersonnelAuthoritiesMutation, { data, loading, error }] = useUpdateCentralPersonnelAuthoritiesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateCentralPersonnelAuthoritiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCentralPersonnelAuthoritiesMutation, Types.UpdateCentralPersonnelAuthoritiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCentralPersonnelAuthoritiesMutation, Types.UpdateCentralPersonnelAuthoritiesMutationVariables>(UpdateCentralPersonnelAuthoritiesDocument, options);
      }
export type UpdateCentralPersonnelAuthoritiesMutationHookResult = ReturnType<typeof useUpdateCentralPersonnelAuthoritiesMutation>;
export type UpdateCentralPersonnelAuthoritiesMutationResult = Apollo.MutationResult<Types.UpdateCentralPersonnelAuthoritiesMutation>;
export type UpdateCentralPersonnelAuthoritiesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCentralPersonnelAuthoritiesMutation, Types.UpdateCentralPersonnelAuthoritiesMutationVariables>;
export const CreateSitePersonnelsDocument = gql`
    mutation CreateSitePersonnels($input: [SitePersonnelCreateInput!]!) @api(name: generalSite) {
  createSitePersonnels(input: $input) {
    info {
      nodesCreated
    }
  }
}
    `;
export type CreateSitePersonnelsMutationFn = Apollo.MutationFunction<Types.CreateSitePersonnelsMutation, Types.CreateSitePersonnelsMutationVariables>;

/**
 * __useCreateSitePersonnelsMutation__
 *
 * To run a mutation, you first call `useCreateSitePersonnelsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSitePersonnelsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSitePersonnelsMutation, { data, loading, error }] = useCreateSitePersonnelsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSitePersonnelsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSitePersonnelsMutation, Types.CreateSitePersonnelsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSitePersonnelsMutation, Types.CreateSitePersonnelsMutationVariables>(CreateSitePersonnelsDocument, options);
      }
export type CreateSitePersonnelsMutationHookResult = ReturnType<typeof useCreateSitePersonnelsMutation>;
export type CreateSitePersonnelsMutationResult = Apollo.MutationResult<Types.CreateSitePersonnelsMutation>;
export type CreateSitePersonnelsMutationOptions = Apollo.BaseMutationOptions<Types.CreateSitePersonnelsMutation, Types.CreateSitePersonnelsMutationVariables>;
export const UpdateSitePersonnelsDocument = gql`
    mutation UpdateSitePersonnels($where: SitePersonnelWhere, $update: SitePersonnelUpdateInput) @api(name: generalSite) {
  updateSitePersonnels(where: $where, update: $update) {
    sitePersonnels {
      VirtualEmployeeUsers {
        email
        firstName
        isDeleted
        lastName
        name
        phone
        realm
        referenceId
        tag
        trId
        uid
      }
    }
  }
}
    `;
export type UpdateSitePersonnelsMutationFn = Apollo.MutationFunction<Types.UpdateSitePersonnelsMutation, Types.UpdateSitePersonnelsMutationVariables>;

/**
 * __useUpdateSitePersonnelsMutation__
 *
 * To run a mutation, you first call `useUpdateSitePersonnelsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSitePersonnelsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSitePersonnelsMutation, { data, loading, error }] = useUpdateSitePersonnelsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateSitePersonnelsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSitePersonnelsMutation, Types.UpdateSitePersonnelsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSitePersonnelsMutation, Types.UpdateSitePersonnelsMutationVariables>(UpdateSitePersonnelsDocument, options);
      }
export type UpdateSitePersonnelsMutationHookResult = ReturnType<typeof useUpdateSitePersonnelsMutation>;
export type UpdateSitePersonnelsMutationResult = Apollo.MutationResult<Types.UpdateSitePersonnelsMutation>;
export type UpdateSitePersonnelsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSitePersonnelsMutation, Types.UpdateSitePersonnelsMutationVariables>;