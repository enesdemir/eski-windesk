import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateComponentStickerTemplatesDocument = gql`
    mutation CreateComponentStickerTemplates($input: [StickerTemplateCreateInput!]!) @api(name: generalAsset) {
  createStickerTemplates(input: $input) {
    stickerTemplates {
      uid
      name
      templateSchema
      isDeleted
      BackgroundImage {
        uid
        url
        name
      }
      Images {
        uid
        url
        name
      }
    }
  }
}
    `;
export type CreateComponentStickerTemplatesMutationFn = Apollo.MutationFunction<Types.CreateComponentStickerTemplatesMutation, Types.CreateComponentStickerTemplatesMutationVariables>;

/**
 * __useCreateComponentStickerTemplatesMutation__
 *
 * To run a mutation, you first call `useCreateComponentStickerTemplatesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateComponentStickerTemplatesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createComponentStickerTemplatesMutation, { data, loading, error }] = useCreateComponentStickerTemplatesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateComponentStickerTemplatesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateComponentStickerTemplatesMutation, Types.CreateComponentStickerTemplatesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateComponentStickerTemplatesMutation, Types.CreateComponentStickerTemplatesMutationVariables>(CreateComponentStickerTemplatesDocument, options);
      }
export type CreateComponentStickerTemplatesMutationHookResult = ReturnType<typeof useCreateComponentStickerTemplatesMutation>;
export type CreateComponentStickerTemplatesMutationResult = Apollo.MutationResult<Types.CreateComponentStickerTemplatesMutation>;
export type CreateComponentStickerTemplatesMutationOptions = Apollo.BaseMutationOptions<Types.CreateComponentStickerTemplatesMutation, Types.CreateComponentStickerTemplatesMutationVariables>;
export const DeleteStickerTemplatesDocument = gql`
    mutation DeleteStickerTemplates($where: StickerTemplateWhere) @api(name: generalAsset) {
  deleteStickerTemplates(where: $where) {
    __typename
  }
}
    `;
export type DeleteStickerTemplatesMutationFn = Apollo.MutationFunction<Types.DeleteStickerTemplatesMutation, Types.DeleteStickerTemplatesMutationVariables>;

/**
 * __useDeleteStickerTemplatesMutation__
 *
 * To run a mutation, you first call `useDeleteStickerTemplatesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteStickerTemplatesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteStickerTemplatesMutation, { data, loading, error }] = useDeleteStickerTemplatesMutation({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useDeleteStickerTemplatesMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteStickerTemplatesMutation, Types.DeleteStickerTemplatesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteStickerTemplatesMutation, Types.DeleteStickerTemplatesMutationVariables>(DeleteStickerTemplatesDocument, options);
      }
export type DeleteStickerTemplatesMutationHookResult = ReturnType<typeof useDeleteStickerTemplatesMutation>;
export type DeleteStickerTemplatesMutationResult = Apollo.MutationResult<Types.DeleteStickerTemplatesMutation>;
export type DeleteStickerTemplatesMutationOptions = Apollo.BaseMutationOptions<Types.DeleteStickerTemplatesMutation, Types.DeleteStickerTemplatesMutationVariables>;