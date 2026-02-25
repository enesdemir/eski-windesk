import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateWorkSpacesDocument = gql`
    mutation UpdateWorkSpaces($where: WorkSpaceWhere, $update: WorkSpaceUpdateInput) @api(name: generalWorkspace) {
  updateWorkSpaces(where: $where, update: $update) {
    __typename
  }
}
    `;
export type UpdateWorkSpacesMutationFn = Apollo.MutationFunction<Types.UpdateWorkSpacesMutation, Types.UpdateWorkSpacesMutationVariables>;

/**
 * __useUpdateWorkSpacesMutation__
 *
 * To run a mutation, you first call `useUpdateWorkSpacesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateWorkSpacesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateWorkSpacesMutation, { data, loading, error }] = useUpdateWorkSpacesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateWorkSpacesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateWorkSpacesMutation, Types.UpdateWorkSpacesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateWorkSpacesMutation, Types.UpdateWorkSpacesMutationVariables>(UpdateWorkSpacesDocument, options);
      }
export type UpdateWorkSpacesMutationHookResult = ReturnType<typeof useUpdateWorkSpacesMutation>;
export type UpdateWorkSpacesMutationResult = Apollo.MutationResult<Types.UpdateWorkSpacesMutation>;
export type UpdateWorkSpacesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateWorkSpacesMutation, Types.UpdateWorkSpacesMutationVariables>;