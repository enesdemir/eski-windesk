import * as Types from '../../types/notification.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateEmailTemplateDocument = gql`
    mutation CreateEmailTemplate($input: CreateEmailTemplateInput!) @api(name: notification) {
  createEmailTemplate(input: $input) {
    templateJson
  }
}
    `;
export type CreateEmailTemplateMutationFn = Apollo.MutationFunction<Types.CreateEmailTemplateMutation, Types.CreateEmailTemplateMutationVariables>;

/**
 * __useCreateEmailTemplateMutation__
 *
 * To run a mutation, you first call `useCreateEmailTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateEmailTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createEmailTemplateMutation, { data, loading, error }] = useCreateEmailTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateEmailTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateEmailTemplateMutation, Types.CreateEmailTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateEmailTemplateMutation, Types.CreateEmailTemplateMutationVariables>(CreateEmailTemplateDocument, options);
      }
export type CreateEmailTemplateMutationHookResult = ReturnType<typeof useCreateEmailTemplateMutation>;
export type CreateEmailTemplateMutationResult = Apollo.MutationResult<Types.CreateEmailTemplateMutation>;
export type CreateEmailTemplateMutationOptions = Apollo.BaseMutationOptions<Types.CreateEmailTemplateMutation, Types.CreateEmailTemplateMutationVariables>;
export const UpdateEmailTemplateDocument = gql`
    mutation UpdateEmailTemplate($input: UpdateEmailTemplateInput!) @api(name: notification) {
  updateEmailTemplate(input: $input) {
    name
    templateJson
  }
}
    `;
export type UpdateEmailTemplateMutationFn = Apollo.MutationFunction<Types.UpdateEmailTemplateMutation, Types.UpdateEmailTemplateMutationVariables>;

/**
 * __useUpdateEmailTemplateMutation__
 *
 * To run a mutation, you first call `useUpdateEmailTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateEmailTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateEmailTemplateMutation, { data, loading, error }] = useUpdateEmailTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateEmailTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateEmailTemplateMutation, Types.UpdateEmailTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateEmailTemplateMutation, Types.UpdateEmailTemplateMutationVariables>(UpdateEmailTemplateDocument, options);
      }
export type UpdateEmailTemplateMutationHookResult = ReturnType<typeof useUpdateEmailTemplateMutation>;
export type UpdateEmailTemplateMutationResult = Apollo.MutationResult<Types.UpdateEmailTemplateMutation>;
export type UpdateEmailTemplateMutationOptions = Apollo.BaseMutationOptions<Types.UpdateEmailTemplateMutation, Types.UpdateEmailTemplateMutationVariables>;
export const DeleteEmailTemplateDocument = gql`
    mutation DeleteEmailTemplate($input: DeleteEmailTemplateInput!) @api(name: notification) {
  deleteEmailTemplate(input: $input) {
    name
  }
}
    `;
export type DeleteEmailTemplateMutationFn = Apollo.MutationFunction<Types.DeleteEmailTemplateMutation, Types.DeleteEmailTemplateMutationVariables>;

/**
 * __useDeleteEmailTemplateMutation__
 *
 * To run a mutation, you first call `useDeleteEmailTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteEmailTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteEmailTemplateMutation, { data, loading, error }] = useDeleteEmailTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteEmailTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteEmailTemplateMutation, Types.DeleteEmailTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteEmailTemplateMutation, Types.DeleteEmailTemplateMutationVariables>(DeleteEmailTemplateDocument, options);
      }
export type DeleteEmailTemplateMutationHookResult = ReturnType<typeof useDeleteEmailTemplateMutation>;
export type DeleteEmailTemplateMutationResult = Apollo.MutationResult<Types.DeleteEmailTemplateMutation>;
export type DeleteEmailTemplateMutationOptions = Apollo.BaseMutationOptions<Types.DeleteEmailTemplateMutation, Types.DeleteEmailTemplateMutationVariables>;
export const CreateMobileNotificationTemplateDocument = gql`
    mutation CreateMobileNotificationTemplate($input: CreateMobileNotificationTemplateInput!) @api(name: notification) {
  createMobileNotificationTemplate(input: $input) {
    name
    title
    description
  }
}
    `;
export type CreateMobileNotificationTemplateMutationFn = Apollo.MutationFunction<Types.CreateMobileNotificationTemplateMutation, Types.CreateMobileNotificationTemplateMutationVariables>;

/**
 * __useCreateMobileNotificationTemplateMutation__
 *
 * To run a mutation, you first call `useCreateMobileNotificationTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateMobileNotificationTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createMobileNotificationTemplateMutation, { data, loading, error }] = useCreateMobileNotificationTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateMobileNotificationTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateMobileNotificationTemplateMutation, Types.CreateMobileNotificationTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateMobileNotificationTemplateMutation, Types.CreateMobileNotificationTemplateMutationVariables>(CreateMobileNotificationTemplateDocument, options);
      }
export type CreateMobileNotificationTemplateMutationHookResult = ReturnType<typeof useCreateMobileNotificationTemplateMutation>;
export type CreateMobileNotificationTemplateMutationResult = Apollo.MutationResult<Types.CreateMobileNotificationTemplateMutation>;
export type CreateMobileNotificationTemplateMutationOptions = Apollo.BaseMutationOptions<Types.CreateMobileNotificationTemplateMutation, Types.CreateMobileNotificationTemplateMutationVariables>;
export const UpdateMobileNotificationTemplateDocument = gql`
    mutation UpdateMobileNotificationTemplate($input: UpdateMobileNotificationTemplateInput!) @api(name: notification) {
  updateMobileNotificationTemplate(input: $input) {
    name
    title
    description
  }
}
    `;
export type UpdateMobileNotificationTemplateMutationFn = Apollo.MutationFunction<Types.UpdateMobileNotificationTemplateMutation, Types.UpdateMobileNotificationTemplateMutationVariables>;

/**
 * __useUpdateMobileNotificationTemplateMutation__
 *
 * To run a mutation, you first call `useUpdateMobileNotificationTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateMobileNotificationTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateMobileNotificationTemplateMutation, { data, loading, error }] = useUpdateMobileNotificationTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateMobileNotificationTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateMobileNotificationTemplateMutation, Types.UpdateMobileNotificationTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateMobileNotificationTemplateMutation, Types.UpdateMobileNotificationTemplateMutationVariables>(UpdateMobileNotificationTemplateDocument, options);
      }
export type UpdateMobileNotificationTemplateMutationHookResult = ReturnType<typeof useUpdateMobileNotificationTemplateMutation>;
export type UpdateMobileNotificationTemplateMutationResult = Apollo.MutationResult<Types.UpdateMobileNotificationTemplateMutation>;
export type UpdateMobileNotificationTemplateMutationOptions = Apollo.BaseMutationOptions<Types.UpdateMobileNotificationTemplateMutation, Types.UpdateMobileNotificationTemplateMutationVariables>;
export const DeleteMobileNotificationTemplateDocument = gql`
    mutation DeleteMobileNotificationTemplate($input: DeleteMobileNotificationTemplateInput!) @api(name: notification) {
  deleteMobileNotificationTemplate(input: $input) {
    name
    title
    description
  }
}
    `;
export type DeleteMobileNotificationTemplateMutationFn = Apollo.MutationFunction<Types.DeleteMobileNotificationTemplateMutation, Types.DeleteMobileNotificationTemplateMutationVariables>;

/**
 * __useDeleteMobileNotificationTemplateMutation__
 *
 * To run a mutation, you first call `useDeleteMobileNotificationTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteMobileNotificationTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteMobileNotificationTemplateMutation, { data, loading, error }] = useDeleteMobileNotificationTemplateMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteMobileNotificationTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteMobileNotificationTemplateMutation, Types.DeleteMobileNotificationTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteMobileNotificationTemplateMutation, Types.DeleteMobileNotificationTemplateMutationVariables>(DeleteMobileNotificationTemplateDocument, options);
      }
export type DeleteMobileNotificationTemplateMutationHookResult = ReturnType<typeof useDeleteMobileNotificationTemplateMutation>;
export type DeleteMobileNotificationTemplateMutationResult = Apollo.MutationResult<Types.DeleteMobileNotificationTemplateMutation>;
export type DeleteMobileNotificationTemplateMutationOptions = Apollo.BaseMutationOptions<Types.DeleteMobileNotificationTemplateMutation, Types.DeleteMobileNotificationTemplateMutationVariables>;