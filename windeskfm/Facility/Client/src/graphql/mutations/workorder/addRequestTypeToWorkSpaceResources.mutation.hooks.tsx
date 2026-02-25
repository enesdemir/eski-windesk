import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AddRequestTypeToWorkSpaceResourcesDocument = gql`
    mutation AddRequestTypeToWorkSpaceResources($idCodeArrayInput: IdCodeArrayInput!) @api(name: workspace) {
  addRequestTypeToWorkSpaceResources(idCodeArrayInput: $idCodeArrayInput) {
    id
    isDeleted
    labels
  }
}
    `;
export type AddRequestTypeToWorkSpaceResourcesMutationFn = Apollo.MutationFunction<Types.AddRequestTypeToWorkSpaceResourcesMutation, Types.AddRequestTypeToWorkSpaceResourcesMutationVariables>;

/**
 * __useAddRequestTypeToWorkSpaceResourcesMutation__
 *
 * To run a mutation, you first call `useAddRequestTypeToWorkSpaceResourcesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddRequestTypeToWorkSpaceResourcesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addRequestTypeToWorkSpaceResourcesMutation, { data, loading, error }] = useAddRequestTypeToWorkSpaceResourcesMutation({
 *   variables: {
 *      idCodeArrayInput: // value for 'idCodeArrayInput'
 *   },
 * });
 */
export function useAddRequestTypeToWorkSpaceResourcesMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddRequestTypeToWorkSpaceResourcesMutation, Types.AddRequestTypeToWorkSpaceResourcesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddRequestTypeToWorkSpaceResourcesMutation, Types.AddRequestTypeToWorkSpaceResourcesMutationVariables>(AddRequestTypeToWorkSpaceResourcesDocument, options);
      }
export type AddRequestTypeToWorkSpaceResourcesMutationHookResult = ReturnType<typeof useAddRequestTypeToWorkSpaceResourcesMutation>;
export type AddRequestTypeToWorkSpaceResourcesMutationResult = Apollo.MutationResult<Types.AddRequestTypeToWorkSpaceResourcesMutation>;
export type AddRequestTypeToWorkSpaceResourcesMutationOptions = Apollo.BaseMutationOptions<Types.AddRequestTypeToWorkSpaceResourcesMutation, Types.AddRequestTypeToWorkSpaceResourcesMutationVariables>;