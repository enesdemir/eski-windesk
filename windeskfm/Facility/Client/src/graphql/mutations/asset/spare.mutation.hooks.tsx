import * as Types from '../../types/asset.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSpareDocument = gql`
    mutation CreateSpare($createSpareInput: CreateSpareInput!) @api(name: asset) {
  createSpare(createSpareInput: $createSpareInput) {
    id
    labels
    spareProperties {
      structureTypeLabel
      structureTypeId
      setNumber
      supplier
      type
      tagNumber
      partNumber
      parentId
      images
      externalNode
      documents
      count
      category
      key
    }
  }
}
    `;
export type CreateSpareMutationFn = Apollo.MutationFunction<Types.CreateSpareMutation, Types.CreateSpareMutationVariables>;

/**
 * __useCreateSpareMutation__
 *
 * To run a mutation, you first call `useCreateSpareMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSpareMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSpareMutation, { data, loading, error }] = useCreateSpareMutation({
 *   variables: {
 *      createSpareInput: // value for 'createSpareInput'
 *   },
 * });
 */
export function useCreateSpareMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSpareMutation, Types.CreateSpareMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSpareMutation, Types.CreateSpareMutationVariables>(CreateSpareDocument, options);
      }
export type CreateSpareMutationHookResult = ReturnType<typeof useCreateSpareMutation>;
export type CreateSpareMutationResult = Apollo.MutationResult<Types.CreateSpareMutation>;
export type CreateSpareMutationOptions = Apollo.BaseMutationOptions<Types.CreateSpareMutation, Types.CreateSpareMutationVariables>;
export const UpdateSpareDocument = gql`
    mutation UpdateSpare($updateSpareInput: UpdateSpareInput!) @api(name: asset) {
  updateSpare(updateSpareInput: $updateSpareInput) {
    id
    labels
    spareProperties {
      type
      tagNumber
      supplier
      structureTypeLabel
      structureTypeId
      setNumber
      partNumber
      parentId
      images
      externalNode
      documents
      count
      category
      key
    }
  }
}
    `;
export type UpdateSpareMutationFn = Apollo.MutationFunction<Types.UpdateSpareMutation, Types.UpdateSpareMutationVariables>;

/**
 * __useUpdateSpareMutation__
 *
 * To run a mutation, you first call `useUpdateSpareMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSpareMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSpareMutation, { data, loading, error }] = useUpdateSpareMutation({
 *   variables: {
 *      updateSpareInput: // value for 'updateSpareInput'
 *   },
 * });
 */
export function useUpdateSpareMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSpareMutation, Types.UpdateSpareMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSpareMutation, Types.UpdateSpareMutationVariables>(UpdateSpareDocument, options);
      }
export type UpdateSpareMutationHookResult = ReturnType<typeof useUpdateSpareMutation>;
export type UpdateSpareMutationResult = Apollo.MutationResult<Types.UpdateSpareMutation>;
export type UpdateSpareMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSpareMutation, Types.UpdateSpareMutationVariables>;
export const SpareAddToWareHouseDocument = gql`
    mutation SpareAddToWareHouse($spareAddToWareHouseInput: SpareAddToWareHouseInput!) @api(name: asset) {
  spareAddToWareHouse(spareAddToWareHouseInput: $spareAddToWareHouseInput)
}
    `;
export type SpareAddToWareHouseMutationFn = Apollo.MutationFunction<Types.SpareAddToWareHouseMutation, Types.SpareAddToWareHouseMutationVariables>;

/**
 * __useSpareAddToWareHouseMutation__
 *
 * To run a mutation, you first call `useSpareAddToWareHouseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSpareAddToWareHouseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [spareAddToWareHouseMutation, { data, loading, error }] = useSpareAddToWareHouseMutation({
 *   variables: {
 *      spareAddToWareHouseInput: // value for 'spareAddToWareHouseInput'
 *   },
 * });
 */
export function useSpareAddToWareHouseMutation(baseOptions?: Apollo.MutationHookOptions<Types.SpareAddToWareHouseMutation, Types.SpareAddToWareHouseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SpareAddToWareHouseMutation, Types.SpareAddToWareHouseMutationVariables>(SpareAddToWareHouseDocument, options);
      }
export type SpareAddToWareHouseMutationHookResult = ReturnType<typeof useSpareAddToWareHouseMutation>;
export type SpareAddToWareHouseMutationResult = Apollo.MutationResult<Types.SpareAddToWareHouseMutation>;
export type SpareAddToWareHouseMutationOptions = Apollo.BaseMutationOptions<Types.SpareAddToWareHouseMutation, Types.SpareAddToWareHouseMutationVariables>;
export const ResourceAddToWareHouseDocument = gql`
    mutation ResourceAddToWareHouse($resourceAddToWareHouseInput: ResourceAddToWareHouseInput!) @api(name: asset) {
  resourceAddToWareHouse(
    resourceAddToWareHouseInput: $resourceAddToWareHouseInput
  )
}
    `;
export type ResourceAddToWareHouseMutationFn = Apollo.MutationFunction<Types.ResourceAddToWareHouseMutation, Types.ResourceAddToWareHouseMutationVariables>;

/**
 * __useResourceAddToWareHouseMutation__
 *
 * To run a mutation, you first call `useResourceAddToWareHouseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useResourceAddToWareHouseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [resourceAddToWareHouseMutation, { data, loading, error }] = useResourceAddToWareHouseMutation({
 *   variables: {
 *      resourceAddToWareHouseInput: // value for 'resourceAddToWareHouseInput'
 *   },
 * });
 */
export function useResourceAddToWareHouseMutation(baseOptions?: Apollo.MutationHookOptions<Types.ResourceAddToWareHouseMutation, Types.ResourceAddToWareHouseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.ResourceAddToWareHouseMutation, Types.ResourceAddToWareHouseMutationVariables>(ResourceAddToWareHouseDocument, options);
      }
export type ResourceAddToWareHouseMutationHookResult = ReturnType<typeof useResourceAddToWareHouseMutation>;
export type ResourceAddToWareHouseMutationResult = Apollo.MutationResult<Types.ResourceAddToWareHouseMutation>;
export type ResourceAddToWareHouseMutationOptions = Apollo.BaseMutationOptions<Types.ResourceAddToWareHouseMutation, Types.ResourceAddToWareHouseMutationVariables>;