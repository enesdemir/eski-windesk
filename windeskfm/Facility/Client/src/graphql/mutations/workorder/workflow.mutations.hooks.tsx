import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateWorkFlowDocument = gql`
    mutation CreateWorkFlow($createWorkFlowInput: CreateWorkFlowInput!) @api(name: workspace) {
  createWorkFlow(createWorkFlowInput: $createWorkFlowInput) {
    nodeMainProperties {
      key
      name
    }
  }
}
    `;
export type CreateWorkFlowMutationFn = Apollo.MutationFunction<Types.CreateWorkFlowMutation, Types.CreateWorkFlowMutationVariables>;

/**
 * __useCreateWorkFlowMutation__
 *
 * To run a mutation, you first call `useCreateWorkFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateWorkFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createWorkFlowMutation, { data, loading, error }] = useCreateWorkFlowMutation({
 *   variables: {
 *      createWorkFlowInput: // value for 'createWorkFlowInput'
 *   },
 * });
 */
export function useCreateWorkFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateWorkFlowMutation, Types.CreateWorkFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateWorkFlowMutation, Types.CreateWorkFlowMutationVariables>(CreateWorkFlowDocument, options);
      }
export type CreateWorkFlowMutationHookResult = ReturnType<typeof useCreateWorkFlowMutation>;
export type CreateWorkFlowMutationResult = Apollo.MutationResult<Types.CreateWorkFlowMutation>;
export type CreateWorkFlowMutationOptions = Apollo.BaseMutationOptions<Types.CreateWorkFlowMutation, Types.CreateWorkFlowMutationVariables>;