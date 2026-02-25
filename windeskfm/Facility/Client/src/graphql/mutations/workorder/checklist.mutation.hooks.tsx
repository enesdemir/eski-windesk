import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateCheckListDocument = gql`
    mutation CreateCheckList($createCheckListInput: CreateCheckListInput!) @api(name: workspace) {
  createCheckList(createCheckListInput: $createCheckListInput) {
    id
    labels
    checkItemOrder
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
      estimatedTime
      timeType
      versionNo
      validityStatus
    }
  }
}
    `;
export type CreateCheckListMutationFn = Apollo.MutationFunction<Types.CreateCheckListMutation, Types.CreateCheckListMutationVariables>;

/**
 * __useCreateCheckListMutation__
 *
 * To run a mutation, you first call `useCreateCheckListMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCheckListMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCheckListMutation, { data, loading, error }] = useCreateCheckListMutation({
 *   variables: {
 *      createCheckListInput: // value for 'createCheckListInput'
 *   },
 * });
 */
export function useCreateCheckListMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCheckListMutation, Types.CreateCheckListMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCheckListMutation, Types.CreateCheckListMutationVariables>(CreateCheckListDocument, options);
      }
export type CreateCheckListMutationHookResult = ReturnType<typeof useCreateCheckListMutation>;
export type CreateCheckListMutationResult = Apollo.MutationResult<Types.CreateCheckListMutation>;
export type CreateCheckListMutationOptions = Apollo.BaseMutationOptions<Types.CreateCheckListMutation, Types.CreateCheckListMutationVariables>;
export const CreateRegulationDocument = gql`
    mutation CreateRegulation($createRegulationInput: CreateRegulationInput!) @api(name: workspace) {
  createRegulation(createRegulationInput: $createRegulationInput) {
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type CreateRegulationMutationFn = Apollo.MutationFunction<Types.CreateRegulationMutation, Types.CreateRegulationMutationVariables>;

/**
 * __useCreateRegulationMutation__
 *
 * To run a mutation, you first call `useCreateRegulationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateRegulationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createRegulationMutation, { data, loading, error }] = useCreateRegulationMutation({
 *   variables: {
 *      createRegulationInput: // value for 'createRegulationInput'
 *   },
 * });
 */
export function useCreateRegulationMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateRegulationMutation, Types.CreateRegulationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateRegulationMutation, Types.CreateRegulationMutationVariables>(CreateRegulationDocument, options);
      }
export type CreateRegulationMutationHookResult = ReturnType<typeof useCreateRegulationMutation>;
export type CreateRegulationMutationResult = Apollo.MutationResult<Types.CreateRegulationMutation>;
export type CreateRegulationMutationOptions = Apollo.BaseMutationOptions<Types.CreateRegulationMutation, Types.CreateRegulationMutationVariables>;
export const UpdateCheckListDocument = gql`
    mutation UpdateCheckList($updateCheckListInput: UpdateCheckListInput!) @api(name: workspace) {
  updateCheckList(updateCheckListInput: $updateCheckListInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type UpdateCheckListMutationFn = Apollo.MutationFunction<Types.UpdateCheckListMutation, Types.UpdateCheckListMutationVariables>;

/**
 * __useUpdateCheckListMutation__
 *
 * To run a mutation, you first call `useUpdateCheckListMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCheckListMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCheckListMutation, { data, loading, error }] = useUpdateCheckListMutation({
 *   variables: {
 *      updateCheckListInput: // value for 'updateCheckListInput'
 *   },
 * });
 */
export function useUpdateCheckListMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCheckListMutation, Types.UpdateCheckListMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCheckListMutation, Types.UpdateCheckListMutationVariables>(UpdateCheckListDocument, options);
      }
export type UpdateCheckListMutationHookResult = ReturnType<typeof useUpdateCheckListMutation>;
export type UpdateCheckListMutationResult = Apollo.MutationResult<Types.UpdateCheckListMutation>;
export type UpdateCheckListMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCheckListMutation, Types.UpdateCheckListMutationVariables>;
export const UpdateRegulationDocument = gql`
    mutation UpdateRegulation($updateRegulationInput: UpdateRegulationInput!) @api(name: workspace) {
  updateRegulation(updateRegulationInput: $updateRegulationInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type UpdateRegulationMutationFn = Apollo.MutationFunction<Types.UpdateRegulationMutation, Types.UpdateRegulationMutationVariables>;

/**
 * __useUpdateRegulationMutation__
 *
 * To run a mutation, you first call `useUpdateRegulationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateRegulationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateRegulationMutation, { data, loading, error }] = useUpdateRegulationMutation({
 *   variables: {
 *      updateRegulationInput: // value for 'updateRegulationInput'
 *   },
 * });
 */
export function useUpdateRegulationMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateRegulationMutation, Types.UpdateRegulationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateRegulationMutation, Types.UpdateRegulationMutationVariables>(UpdateRegulationDocument, options);
      }
export type UpdateRegulationMutationHookResult = ReturnType<typeof useUpdateRegulationMutation>;
export type UpdateRegulationMutationResult = Apollo.MutationResult<Types.UpdateRegulationMutation>;
export type UpdateRegulationMutationOptions = Apollo.BaseMutationOptions<Types.UpdateRegulationMutation, Types.UpdateRegulationMutationVariables>;
export const DeleteCheckListDocument = gql`
    mutation DeleteCheckList($deleteCheckListInput: DeleteCheckListInput!) @api(name: workspace) {
  deleteCheckList(deleteCheckListInput: $deleteCheckListInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type DeleteCheckListMutationFn = Apollo.MutationFunction<Types.DeleteCheckListMutation, Types.DeleteCheckListMutationVariables>;

/**
 * __useDeleteCheckListMutation__
 *
 * To run a mutation, you first call `useDeleteCheckListMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCheckListMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCheckListMutation, { data, loading, error }] = useDeleteCheckListMutation({
 *   variables: {
 *      deleteCheckListInput: // value for 'deleteCheckListInput'
 *   },
 * });
 */
export function useDeleteCheckListMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteCheckListMutation, Types.DeleteCheckListMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteCheckListMutation, Types.DeleteCheckListMutationVariables>(DeleteCheckListDocument, options);
      }
export type DeleteCheckListMutationHookResult = ReturnType<typeof useDeleteCheckListMutation>;
export type DeleteCheckListMutationResult = Apollo.MutationResult<Types.DeleteCheckListMutation>;
export type DeleteCheckListMutationOptions = Apollo.BaseMutationOptions<Types.DeleteCheckListMutation, Types.DeleteCheckListMutationVariables>;
export const CreateCheckListCheckItemRelationDocument = gql`
    mutation CreateCheckListCheckItemRelation($createCheckItemRelationInput: CheckItemRelationInput!) @api(name: workspace) {
  createCheckListCheckItemRelation(
    createCheckItemRelationInput: $createCheckItemRelationInput
  ) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type CreateCheckListCheckItemRelationMutationFn = Apollo.MutationFunction<Types.CreateCheckListCheckItemRelationMutation, Types.CreateCheckListCheckItemRelationMutationVariables>;

/**
 * __useCreateCheckListCheckItemRelationMutation__
 *
 * To run a mutation, you first call `useCreateCheckListCheckItemRelationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCheckListCheckItemRelationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCheckListCheckItemRelationMutation, { data, loading, error }] = useCreateCheckListCheckItemRelationMutation({
 *   variables: {
 *      createCheckItemRelationInput: // value for 'createCheckItemRelationInput'
 *   },
 * });
 */
export function useCreateCheckListCheckItemRelationMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCheckListCheckItemRelationMutation, Types.CreateCheckListCheckItemRelationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCheckListCheckItemRelationMutation, Types.CreateCheckListCheckItemRelationMutationVariables>(CreateCheckListCheckItemRelationDocument, options);
      }
export type CreateCheckListCheckItemRelationMutationHookResult = ReturnType<typeof useCreateCheckListCheckItemRelationMutation>;
export type CreateCheckListCheckItemRelationMutationResult = Apollo.MutationResult<Types.CreateCheckListCheckItemRelationMutation>;
export type CreateCheckListCheckItemRelationMutationOptions = Apollo.BaseMutationOptions<Types.CreateCheckListCheckItemRelationMutation, Types.CreateCheckListCheckItemRelationMutationVariables>;
export const DeleteCheckListCheckItemRelationDocument = gql`
    mutation DeleteCheckListCheckItemRelation($deleteCheckItemRelationInput: DeleteCheckItemRelationInput!) @api(name: workspace) {
  deleteCheckListCheckItemRelation(
    deleteCheckItemRelationInput: $deleteCheckItemRelationInput
  ) {
    id
    labels
  }
}
    `;
export type DeleteCheckListCheckItemRelationMutationFn = Apollo.MutationFunction<Types.DeleteCheckListCheckItemRelationMutation, Types.DeleteCheckListCheckItemRelationMutationVariables>;

/**
 * __useDeleteCheckListCheckItemRelationMutation__
 *
 * To run a mutation, you first call `useDeleteCheckListCheckItemRelationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteCheckListCheckItemRelationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteCheckListCheckItemRelationMutation, { data, loading, error }] = useDeleteCheckListCheckItemRelationMutation({
 *   variables: {
 *      deleteCheckItemRelationInput: // value for 'deleteCheckItemRelationInput'
 *   },
 * });
 */
export function useDeleteCheckListCheckItemRelationMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteCheckListCheckItemRelationMutation, Types.DeleteCheckListCheckItemRelationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteCheckListCheckItemRelationMutation, Types.DeleteCheckListCheckItemRelationMutationVariables>(DeleteCheckListCheckItemRelationDocument, options);
      }
export type DeleteCheckListCheckItemRelationMutationHookResult = ReturnType<typeof useDeleteCheckListCheckItemRelationMutation>;
export type DeleteCheckListCheckItemRelationMutationResult = Apollo.MutationResult<Types.DeleteCheckListCheckItemRelationMutation>;
export type DeleteCheckListCheckItemRelationMutationOptions = Apollo.BaseMutationOptions<Types.DeleteCheckListCheckItemRelationMutation, Types.DeleteCheckListCheckItemRelationMutationVariables>;
export const DeleteRegulationDocument = gql`
    mutation DeleteRegulation($deleteRegulationInput: DeleteRegulationInput!) @api(name: workspace) {
  deleteRegulation(deleteRegulationInput: $deleteRegulationInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
    }
  }
}
    `;
export type DeleteRegulationMutationFn = Apollo.MutationFunction<Types.DeleteRegulationMutation, Types.DeleteRegulationMutationVariables>;

/**
 * __useDeleteRegulationMutation__
 *
 * To run a mutation, you first call `useDeleteRegulationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteRegulationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteRegulationMutation, { data, loading, error }] = useDeleteRegulationMutation({
 *   variables: {
 *      deleteRegulationInput: // value for 'deleteRegulationInput'
 *   },
 * });
 */
export function useDeleteRegulationMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteRegulationMutation, Types.DeleteRegulationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteRegulationMutation, Types.DeleteRegulationMutationVariables>(DeleteRegulationDocument, options);
      }
export type DeleteRegulationMutationHookResult = ReturnType<typeof useDeleteRegulationMutation>;
export type DeleteRegulationMutationResult = Apollo.MutationResult<Types.DeleteRegulationMutation>;
export type DeleteRegulationMutationOptions = Apollo.BaseMutationOptions<Types.DeleteRegulationMutation, Types.DeleteRegulationMutationVariables>;