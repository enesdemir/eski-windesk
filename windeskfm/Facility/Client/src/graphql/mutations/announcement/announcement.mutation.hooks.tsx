import * as Types from '../../types/announcement.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateAnnouncementDocument = gql`
    mutation CreateAnnouncement($createAnnouncementInput: CreateAnnouncementInput!) @api(name: announcement) {
  createAnnouncement(createAnnouncementInput: $createAnnouncementInput) {
    id
    labels
    title
    description
    startDate
    endDate
    key
    announcementStatus
  }
}
    `;
export type CreateAnnouncementMutationFn = Apollo.MutationFunction<Types.CreateAnnouncementMutation, Types.CreateAnnouncementMutationVariables>;

/**
 * __useCreateAnnouncementMutation__
 *
 * To run a mutation, you first call `useCreateAnnouncementMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateAnnouncementMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createAnnouncementMutation, { data, loading, error }] = useCreateAnnouncementMutation({
 *   variables: {
 *      createAnnouncementInput: // value for 'createAnnouncementInput'
 *   },
 * });
 */
export function useCreateAnnouncementMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateAnnouncementMutation, Types.CreateAnnouncementMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateAnnouncementMutation, Types.CreateAnnouncementMutationVariables>(CreateAnnouncementDocument, options);
      }
export type CreateAnnouncementMutationHookResult = ReturnType<typeof useCreateAnnouncementMutation>;
export type CreateAnnouncementMutationResult = Apollo.MutationResult<Types.CreateAnnouncementMutation>;
export type CreateAnnouncementMutationOptions = Apollo.BaseMutationOptions<Types.CreateAnnouncementMutation, Types.CreateAnnouncementMutationVariables>;
export const UpdateAnnouncementDocument = gql`
    mutation UpdateAnnouncement($updateAnnouncementInput: UpdateAnnouncementInput!) @api(name: announcement) {
  updateAnnouncement(updateAnnouncementInput: $updateAnnouncementInput) {
    id
    labels
    title
    description
    startDate
    endDate
    key
    announcementStatus
  }
}
    `;
export type UpdateAnnouncementMutationFn = Apollo.MutationFunction<Types.UpdateAnnouncementMutation, Types.UpdateAnnouncementMutationVariables>;

/**
 * __useUpdateAnnouncementMutation__
 *
 * To run a mutation, you first call `useUpdateAnnouncementMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateAnnouncementMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateAnnouncementMutation, { data, loading, error }] = useUpdateAnnouncementMutation({
 *   variables: {
 *      updateAnnouncementInput: // value for 'updateAnnouncementInput'
 *   },
 * });
 */
export function useUpdateAnnouncementMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateAnnouncementMutation, Types.UpdateAnnouncementMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateAnnouncementMutation, Types.UpdateAnnouncementMutationVariables>(UpdateAnnouncementDocument, options);
      }
export type UpdateAnnouncementMutationHookResult = ReturnType<typeof useUpdateAnnouncementMutation>;
export type UpdateAnnouncementMutationResult = Apollo.MutationResult<Types.UpdateAnnouncementMutation>;
export type UpdateAnnouncementMutationOptions = Apollo.BaseMutationOptions<Types.UpdateAnnouncementMutation, Types.UpdateAnnouncementMutationVariables>;
export const AddIntegrationToAnnouncementDocument = gql`
    mutation AddIntegrationToAnnouncement($addIntegrationToAnnouncementInput: AddIntegrationToAnnouncementInput!) @api(name: announcement) {
  addIntegrationToAnnouncement(
    addIntegrationToAnnouncementInput: $addIntegrationToAnnouncementInput
  ) {
    id
    key
    labels
    announcementStatus
  }
}
    `;
export type AddIntegrationToAnnouncementMutationFn = Apollo.MutationFunction<Types.AddIntegrationToAnnouncementMutation, Types.AddIntegrationToAnnouncementMutationVariables>;

/**
 * __useAddIntegrationToAnnouncementMutation__
 *
 * To run a mutation, you first call `useAddIntegrationToAnnouncementMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddIntegrationToAnnouncementMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addIntegrationToAnnouncementMutation, { data, loading, error }] = useAddIntegrationToAnnouncementMutation({
 *   variables: {
 *      addIntegrationToAnnouncementInput: // value for 'addIntegrationToAnnouncementInput'
 *   },
 * });
 */
export function useAddIntegrationToAnnouncementMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddIntegrationToAnnouncementMutation, Types.AddIntegrationToAnnouncementMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddIntegrationToAnnouncementMutation, Types.AddIntegrationToAnnouncementMutationVariables>(AddIntegrationToAnnouncementDocument, options);
      }
export type AddIntegrationToAnnouncementMutationHookResult = ReturnType<typeof useAddIntegrationToAnnouncementMutation>;
export type AddIntegrationToAnnouncementMutationResult = Apollo.MutationResult<Types.AddIntegrationToAnnouncementMutation>;
export type AddIntegrationToAnnouncementMutationOptions = Apollo.BaseMutationOptions<Types.AddIntegrationToAnnouncementMutation, Types.AddIntegrationToAnnouncementMutationVariables>;