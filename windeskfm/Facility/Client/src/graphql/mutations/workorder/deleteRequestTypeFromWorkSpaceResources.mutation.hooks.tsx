import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const DeleteRequestTypeFromWorkSpaceResourcesDocument = gql`
    mutation DeleteRequestTypeFromWorkSpaceResources($idCodeArrayInput: IdCodeArrayInput!) @api(name: workspace) {
  deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput: $idCodeArrayInput) {
    id
    isCanceled
    isDeleted
  }
}
    `;
export type DeleteRequestTypeFromWorkSpaceResourcesMutationFn = Apollo.MutationFunction<Types.DeleteRequestTypeFromWorkSpaceResourcesMutation, Types.DeleteRequestTypeFromWorkSpaceResourcesMutationVariables>;

/**
 * __useDeleteRequestTypeFromWorkSpaceResourcesMutation__
 *
 * To run a mutation, you first call `useDeleteRequestTypeFromWorkSpaceResourcesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteRequestTypeFromWorkSpaceResourcesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteRequestTypeFromWorkSpaceResourcesMutation, { data, loading, error }] = useDeleteRequestTypeFromWorkSpaceResourcesMutation({
 *   variables: {
 *      idCodeArrayInput: // value for 'idCodeArrayInput'
 *   },
 * });
 */
export function useDeleteRequestTypeFromWorkSpaceResourcesMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteRequestTypeFromWorkSpaceResourcesMutation, Types.DeleteRequestTypeFromWorkSpaceResourcesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteRequestTypeFromWorkSpaceResourcesMutation, Types.DeleteRequestTypeFromWorkSpaceResourcesMutationVariables>(DeleteRequestTypeFromWorkSpaceResourcesDocument, options);
      }
export type DeleteRequestTypeFromWorkSpaceResourcesMutationHookResult = ReturnType<typeof useDeleteRequestTypeFromWorkSpaceResourcesMutation>;
export type DeleteRequestTypeFromWorkSpaceResourcesMutationResult = Apollo.MutationResult<Types.DeleteRequestTypeFromWorkSpaceResourcesMutation>;
export type DeleteRequestTypeFromWorkSpaceResourcesMutationOptions = Apollo.BaseMutationOptions<Types.DeleteRequestTypeFromWorkSpaceResourcesMutation, Types.DeleteRequestTypeFromWorkSpaceResourcesMutationVariables>;