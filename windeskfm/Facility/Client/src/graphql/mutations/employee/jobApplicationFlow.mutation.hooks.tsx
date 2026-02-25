import * as Types from '../../types/employee.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateStageFlowDocument = gql`
    mutation CreateStageFlow($flow: StageFlowInput!) @api(name: employee) {
  createStageFlow(flow: $flow) {
    uid
    name
    description
    version
    isActive
    isDefault
    createdAt
  }
}
    `;
export type CreateStageFlowMutationFn = Apollo.MutationFunction<Types.CreateStageFlowMutation, Types.CreateStageFlowMutationVariables>;

/**
 * __useCreateStageFlowMutation__
 *
 * To run a mutation, you first call `useCreateStageFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateStageFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createStageFlowMutation, { data, loading, error }] = useCreateStageFlowMutation({
 *   variables: {
 *      flow: // value for 'flow'
 *   },
 * });
 */
export function useCreateStageFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateStageFlowMutation, Types.CreateStageFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateStageFlowMutation, Types.CreateStageFlowMutationVariables>(CreateStageFlowDocument, options);
      }
export type CreateStageFlowMutationHookResult = ReturnType<typeof useCreateStageFlowMutation>;
export type CreateStageFlowMutationResult = Apollo.MutationResult<Types.CreateStageFlowMutation>;
export type CreateStageFlowMutationOptions = Apollo.BaseMutationOptions<Types.CreateStageFlowMutation, Types.CreateStageFlowMutationVariables>;
export const UpdateStageFlowDocument = gql`
    mutation UpdateStageFlow($stageFlowId: ID!, $flow: StageFlowInput!) @api(name: employee) {
  updateStageFlow(stageFlowId: $stageFlowId, flow: $flow) {
    uid
    name
    description
    version
    isActive
    isDefault
    updatedAt
  }
}
    `;
export type UpdateStageFlowMutationFn = Apollo.MutationFunction<Types.UpdateStageFlowMutation, Types.UpdateStageFlowMutationVariables>;

/**
 * __useUpdateStageFlowMutation__
 *
 * To run a mutation, you first call `useUpdateStageFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateStageFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateStageFlowMutation, { data, loading, error }] = useUpdateStageFlowMutation({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *      flow: // value for 'flow'
 *   },
 * });
 */
export function useUpdateStageFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateStageFlowMutation, Types.UpdateStageFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateStageFlowMutation, Types.UpdateStageFlowMutationVariables>(UpdateStageFlowDocument, options);
      }
export type UpdateStageFlowMutationHookResult = ReturnType<typeof useUpdateStageFlowMutation>;
export type UpdateStageFlowMutationResult = Apollo.MutationResult<Types.UpdateStageFlowMutation>;
export type UpdateStageFlowMutationOptions = Apollo.BaseMutationOptions<Types.UpdateStageFlowMutation, Types.UpdateStageFlowMutationVariables>;
export const DeleteStageFlowDocument = gql`
    mutation DeleteStageFlow($stageFlowId: ID!) @api(name: employee) {
  deleteStageFlow(stageFlowId: $stageFlowId)
}
    `;
export type DeleteStageFlowMutationFn = Apollo.MutationFunction<Types.DeleteStageFlowMutation, Types.DeleteStageFlowMutationVariables>;

/**
 * __useDeleteStageFlowMutation__
 *
 * To run a mutation, you first call `useDeleteStageFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteStageFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteStageFlowMutation, { data, loading, error }] = useDeleteStageFlowMutation({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *   },
 * });
 */
export function useDeleteStageFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteStageFlowMutation, Types.DeleteStageFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteStageFlowMutation, Types.DeleteStageFlowMutationVariables>(DeleteStageFlowDocument, options);
      }
export type DeleteStageFlowMutationHookResult = ReturnType<typeof useDeleteStageFlowMutation>;
export type DeleteStageFlowMutationResult = Apollo.MutationResult<Types.DeleteStageFlowMutation>;
export type DeleteStageFlowMutationOptions = Apollo.BaseMutationOptions<Types.DeleteStageFlowMutation, Types.DeleteStageFlowMutationVariables>;
export const AddStageToFlowDocument = gql`
    mutation AddStageToFlow($stageFlowId: ID!, $afterStageId: ID!, $stage: ApprovalStageTemplateInput!) @api(name: employee) {
  addStageToFlow(
    stageFlowId: $stageFlowId
    afterStageId: $afterStageId
    stage: $stage
  ) {
    uid
    name
    level
    description
    requiredApprovals
    requiresAllApprovals
    evaluationCriteria
    isTemplate
    templateId
  }
}
    `;
export type AddStageToFlowMutationFn = Apollo.MutationFunction<Types.AddStageToFlowMutation, Types.AddStageToFlowMutationVariables>;

/**
 * __useAddStageToFlowMutation__
 *
 * To run a mutation, you first call `useAddStageToFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddStageToFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addStageToFlowMutation, { data, loading, error }] = useAddStageToFlowMutation({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *      afterStageId: // value for 'afterStageId'
 *      stage: // value for 'stage'
 *   },
 * });
 */
export function useAddStageToFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddStageToFlowMutation, Types.AddStageToFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddStageToFlowMutation, Types.AddStageToFlowMutationVariables>(AddStageToFlowDocument, options);
      }
export type AddStageToFlowMutationHookResult = ReturnType<typeof useAddStageToFlowMutation>;
export type AddStageToFlowMutationResult = Apollo.MutationResult<Types.AddStageToFlowMutation>;
export type AddStageToFlowMutationOptions = Apollo.BaseMutationOptions<Types.AddStageToFlowMutation, Types.AddStageToFlowMutationVariables>;
export const RemoveStageFromFlowDocument = gql`
    mutation RemoveStageFromFlow($stageFlowId: ID!, $stageId: ID!) @api(name: employee) {
  removeStageFromFlow(stageFlowId: $stageFlowId, stageId: $stageId)
}
    `;
export type RemoveStageFromFlowMutationFn = Apollo.MutationFunction<Types.RemoveStageFromFlowMutation, Types.RemoveStageFromFlowMutationVariables>;

/**
 * __useRemoveStageFromFlowMutation__
 *
 * To run a mutation, you first call `useRemoveStageFromFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRemoveStageFromFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [removeStageFromFlowMutation, { data, loading, error }] = useRemoveStageFromFlowMutation({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *      stageId: // value for 'stageId'
 *   },
 * });
 */
export function useRemoveStageFromFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.RemoveStageFromFlowMutation, Types.RemoveStageFromFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RemoveStageFromFlowMutation, Types.RemoveStageFromFlowMutationVariables>(RemoveStageFromFlowDocument, options);
      }
export type RemoveStageFromFlowMutationHookResult = ReturnType<typeof useRemoveStageFromFlowMutation>;
export type RemoveStageFromFlowMutationResult = Apollo.MutationResult<Types.RemoveStageFromFlowMutation>;
export type RemoveStageFromFlowMutationOptions = Apollo.BaseMutationOptions<Types.RemoveStageFromFlowMutation, Types.RemoveStageFromFlowMutationVariables>;
export const UpdateStageTemplateDocument = gql`
    mutation UpdateStageTemplate($stageId: ID!, $stage: ApprovalStageTemplateInput!) @api(name: employee) {
  updateStageTemplate(stageId: $stageId, stage: $stage) {
    uid
    name
    description
    requiredApprovals
    requiresAllApprovals
    evaluationCriteria
  }
}
    `;
export type UpdateStageTemplateMutationFn = Apollo.MutationFunction<Types.UpdateStageTemplateMutation, Types.UpdateStageTemplateMutationVariables>;

/**
 * __useUpdateStageTemplateMutation__
 *
 * To run a mutation, you first call `useUpdateStageTemplateMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateStageTemplateMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateStageTemplateMutation, { data, loading, error }] = useUpdateStageTemplateMutation({
 *   variables: {
 *      stageId: // value for 'stageId'
 *      stage: // value for 'stage'
 *   },
 * });
 */
export function useUpdateStageTemplateMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateStageTemplateMutation, Types.UpdateStageTemplateMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateStageTemplateMutation, Types.UpdateStageTemplateMutationVariables>(UpdateStageTemplateDocument, options);
      }
export type UpdateStageTemplateMutationHookResult = ReturnType<typeof useUpdateStageTemplateMutation>;
export type UpdateStageTemplateMutationResult = Apollo.MutationResult<Types.UpdateStageTemplateMutation>;
export type UpdateStageTemplateMutationOptions = Apollo.BaseMutationOptions<Types.UpdateStageTemplateMutation, Types.UpdateStageTemplateMutationVariables>;
export const CreateApplicationWithStageFlowDocument = gql`
    mutation CreateApplicationWithStageFlow($applicationId: ID!, $stageFlowId: ID!) @api(name: employee) {
  createApplicationWithStageFlow(
    applicationId: $applicationId
    stageFlowId: $stageFlowId
  ) {
    uid
    status
    stageFlow {
      uid
      name
      version
    }
  }
}
    `;
export type CreateApplicationWithStageFlowMutationFn = Apollo.MutationFunction<Types.CreateApplicationWithStageFlowMutation, Types.CreateApplicationWithStageFlowMutationVariables>;

/**
 * __useCreateApplicationWithStageFlowMutation__
 *
 * To run a mutation, you first call `useCreateApplicationWithStageFlowMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateApplicationWithStageFlowMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createApplicationWithStageFlowMutation, { data, loading, error }] = useCreateApplicationWithStageFlowMutation({
 *   variables: {
 *      applicationId: // value for 'applicationId'
 *      stageFlowId: // value for 'stageFlowId'
 *   },
 * });
 */
export function useCreateApplicationWithStageFlowMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateApplicationWithStageFlowMutation, Types.CreateApplicationWithStageFlowMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateApplicationWithStageFlowMutation, Types.CreateApplicationWithStageFlowMutationVariables>(CreateApplicationWithStageFlowDocument, options);
      }
export type CreateApplicationWithStageFlowMutationHookResult = ReturnType<typeof useCreateApplicationWithStageFlowMutation>;
export type CreateApplicationWithStageFlowMutationResult = Apollo.MutationResult<Types.CreateApplicationWithStageFlowMutation>;
export type CreateApplicationWithStageFlowMutationOptions = Apollo.BaseMutationOptions<Types.CreateApplicationWithStageFlowMutation, Types.CreateApplicationWithStageFlowMutationVariables>;
export const AssignReviewersToStageDocument = gql`
    mutation AssignReviewersToStage($stageId: ID!, $reviewers: [VirtualUserInput!]!) @api(name: employee) {
  assignReviewersToStage(stageId: $stageId, reviewers: $reviewers) {
    uid
    name
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
    }
  }
}
    `;
export type AssignReviewersToStageMutationFn = Apollo.MutationFunction<Types.AssignReviewersToStageMutation, Types.AssignReviewersToStageMutationVariables>;

/**
 * __useAssignReviewersToStageMutation__
 *
 * To run a mutation, you first call `useAssignReviewersToStageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAssignReviewersToStageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [assignReviewersToStageMutation, { data, loading, error }] = useAssignReviewersToStageMutation({
 *   variables: {
 *      stageId: // value for 'stageId'
 *      reviewers: // value for 'reviewers'
 *   },
 * });
 */
export function useAssignReviewersToStageMutation(baseOptions?: Apollo.MutationHookOptions<Types.AssignReviewersToStageMutation, Types.AssignReviewersToStageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AssignReviewersToStageMutation, Types.AssignReviewersToStageMutationVariables>(AssignReviewersToStageDocument, options);
      }
export type AssignReviewersToStageMutationHookResult = ReturnType<typeof useAssignReviewersToStageMutation>;
export type AssignReviewersToStageMutationResult = Apollo.MutationResult<Types.AssignReviewersToStageMutation>;
export type AssignReviewersToStageMutationOptions = Apollo.BaseMutationOptions<Types.AssignReviewersToStageMutation, Types.AssignReviewersToStageMutationVariables>;
export const RemoveReviewerFromStageDocument = gql`
    mutation RemoveReviewerFromStage($stageId: ID!, $reviewerId: ID!) @api(name: employee) {
  removeReviewerFromStage(stageId: $stageId, reviewerId: $reviewerId) {
    uid
    name
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
    }
  }
}
    `;
export type RemoveReviewerFromStageMutationFn = Apollo.MutationFunction<Types.RemoveReviewerFromStageMutation, Types.RemoveReviewerFromStageMutationVariables>;

/**
 * __useRemoveReviewerFromStageMutation__
 *
 * To run a mutation, you first call `useRemoveReviewerFromStageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRemoveReviewerFromStageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [removeReviewerFromStageMutation, { data, loading, error }] = useRemoveReviewerFromStageMutation({
 *   variables: {
 *      stageId: // value for 'stageId'
 *      reviewerId: // value for 'reviewerId'
 *   },
 * });
 */
export function useRemoveReviewerFromStageMutation(baseOptions?: Apollo.MutationHookOptions<Types.RemoveReviewerFromStageMutation, Types.RemoveReviewerFromStageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RemoveReviewerFromStageMutation, Types.RemoveReviewerFromStageMutationVariables>(RemoveReviewerFromStageDocument, options);
      }
export type RemoveReviewerFromStageMutationHookResult = ReturnType<typeof useRemoveReviewerFromStageMutation>;
export type RemoveReviewerFromStageMutationResult = Apollo.MutationResult<Types.RemoveReviewerFromStageMutation>;
export type RemoveReviewerFromStageMutationOptions = Apollo.BaseMutationOptions<Types.RemoveReviewerFromStageMutation, Types.RemoveReviewerFromStageMutationVariables>;
export const UpdateStageReviewersDocument = gql`
    mutation UpdateStageReviewers($stageId: ID!, $reviewers: [VirtualUserInput!]!) @api(name: employee) {
  updateStageReviewers(stageId: $stageId, reviewers: $reviewers) {
    uid
    name
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
    }
  }
}
    `;
export type UpdateStageReviewersMutationFn = Apollo.MutationFunction<Types.UpdateStageReviewersMutation, Types.UpdateStageReviewersMutationVariables>;

/**
 * __useUpdateStageReviewersMutation__
 *
 * To run a mutation, you first call `useUpdateStageReviewersMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateStageReviewersMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateStageReviewersMutation, { data, loading, error }] = useUpdateStageReviewersMutation({
 *   variables: {
 *      stageId: // value for 'stageId'
 *      reviewers: // value for 'reviewers'
 *   },
 * });
 */
export function useUpdateStageReviewersMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateStageReviewersMutation, Types.UpdateStageReviewersMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateStageReviewersMutation, Types.UpdateStageReviewersMutationVariables>(UpdateStageReviewersDocument, options);
      }
export type UpdateStageReviewersMutationHookResult = ReturnType<typeof useUpdateStageReviewersMutation>;
export type UpdateStageReviewersMutationResult = Apollo.MutationResult<Types.UpdateStageReviewersMutation>;
export type UpdateStageReviewersMutationOptions = Apollo.BaseMutationOptions<Types.UpdateStageReviewersMutation, Types.UpdateStageReviewersMutationVariables>;
export const ApproveStageDocument = gql`
    mutation ApproveStage($stageId: ID!, $reviewerId: ID!, $decision: Decision!, $comments: String, $score: Int) @api(name: employee) {
  approveStage(
    stageId: $stageId
    reviewerId: $reviewerId
    decision: $decision
    comments: $comments
    score: $score
  ) {
    uid
    name
    status
    receivedApprovals
    requiredApprovals
    comments
    score
  }
}
    `;
export type ApproveStageMutationFn = Apollo.MutationFunction<Types.ApproveStageMutation, Types.ApproveStageMutationVariables>;

/**
 * __useApproveStageMutation__
 *
 * To run a mutation, you first call `useApproveStageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useApproveStageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [approveStageMutation, { data, loading, error }] = useApproveStageMutation({
 *   variables: {
 *      stageId: // value for 'stageId'
 *      reviewerId: // value for 'reviewerId'
 *      decision: // value for 'decision'
 *      comments: // value for 'comments'
 *      score: // value for 'score'
 *   },
 * });
 */
export function useApproveStageMutation(baseOptions?: Apollo.MutationHookOptions<Types.ApproveStageMutation, Types.ApproveStageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.ApproveStageMutation, Types.ApproveStageMutationVariables>(ApproveStageDocument, options);
      }
export type ApproveStageMutationHookResult = ReturnType<typeof useApproveStageMutation>;
export type ApproveStageMutationResult = Apollo.MutationResult<Types.ApproveStageMutation>;
export type ApproveStageMutationOptions = Apollo.BaseMutationOptions<Types.ApproveStageMutation, Types.ApproveStageMutationVariables>;