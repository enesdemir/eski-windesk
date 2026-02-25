import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateStickerTemplatesDocument = gql`
    mutation CreateStickerTemplates($input: [StickerTemplateCreateInput!]!) @api(name: generalFacility) {
  createStickerTemplates(input: $input) {
    stickerTemplates {
      uid
      name
    }
  }
}
    `;
export type CreateStickerTemplatesMutationFn = Apollo.MutationFunction<Types.CreateStickerTemplatesMutation, Types.CreateStickerTemplatesMutationVariables>;

/**
 * __useCreateStickerTemplatesMutation__
 *
 * To run a mutation, you first call `useCreateStickerTemplatesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateStickerTemplatesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createStickerTemplatesMutation, { data, loading, error }] = useCreateStickerTemplatesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateStickerTemplatesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateStickerTemplatesMutation, Types.CreateStickerTemplatesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateStickerTemplatesMutation, Types.CreateStickerTemplatesMutationVariables>(CreateStickerTemplatesDocument, options);
      }
export type CreateStickerTemplatesMutationHookResult = ReturnType<typeof useCreateStickerTemplatesMutation>;
export type CreateStickerTemplatesMutationResult = Apollo.MutationResult<Types.CreateStickerTemplatesMutation>;
export type CreateStickerTemplatesMutationOptions = Apollo.BaseMutationOptions<Types.CreateStickerTemplatesMutation, Types.CreateStickerTemplatesMutationVariables>;
export const DeleteStickerTemplatesDocument = gql`
    mutation DeleteStickerTemplates($where: StickerTemplateWhere) @api(name: generalFacility) {
  deleteStickerTemplates(where: $where) {
    nodesDeleted
    relationshipsDeleted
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