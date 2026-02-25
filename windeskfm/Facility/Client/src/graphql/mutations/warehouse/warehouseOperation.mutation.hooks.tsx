import * as Types from '../../types/warehouse.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WarehouseOperationDocument = gql`
    mutation WarehouseOperation($input: WarehouseOperationInput) @api(name: warehouse) {
  warehouseOperation(input: $input) {
    success
    statusCode
    message
    data {
      code
      name
      description
      type
      status
      area
      volume
      openingTime
      closingTime
      requestType
      spaceKey
    }
  }
}
    `;
export type WarehouseOperationMutationFn = Apollo.MutationFunction<Types.WarehouseOperationMutation, Types.WarehouseOperationMutationVariables>;

/**
 * __useWarehouseOperationMutation__
 *
 * To run a mutation, you first call `useWarehouseOperationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useWarehouseOperationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [warehouseOperationMutation, { data, loading, error }] = useWarehouseOperationMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useWarehouseOperationMutation(baseOptions?: Apollo.MutationHookOptions<Types.WarehouseOperationMutation, Types.WarehouseOperationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.WarehouseOperationMutation, Types.WarehouseOperationMutationVariables>(WarehouseOperationDocument, options);
      }
export type WarehouseOperationMutationHookResult = ReturnType<typeof useWarehouseOperationMutation>;
export type WarehouseOperationMutationResult = Apollo.MutationResult<Types.WarehouseOperationMutation>;
export type WarehouseOperationMutationOptions = Apollo.BaseMutationOptions<Types.WarehouseOperationMutation, Types.WarehouseOperationMutationVariables>;