import * as Types from '../../types/warehouse.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateStockThresholdsDocument = gql`
    mutation UpdateStockThresholds($where: StockThresholdWhere, $update: StockThresholdUpdateInput) @api(name: generalWarehouse) {
  updateStockThresholds(where: $where, update: $update) {
    stockThresholds {
      uid
      isDeleted
    }
  }
}
    `;
export type UpdateStockThresholdsMutationFn = Apollo.MutationFunction<Types.UpdateStockThresholdsMutation, Types.UpdateStockThresholdsMutationVariables>;

/**
 * __useUpdateStockThresholdsMutation__
 *
 * To run a mutation, you first call `useUpdateStockThresholdsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateStockThresholdsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateStockThresholdsMutation, { data, loading, error }] = useUpdateStockThresholdsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateStockThresholdsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateStockThresholdsMutation, Types.UpdateStockThresholdsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateStockThresholdsMutation, Types.UpdateStockThresholdsMutationVariables>(UpdateStockThresholdsDocument, options);
      }
export type UpdateStockThresholdsMutationHookResult = ReturnType<typeof useUpdateStockThresholdsMutation>;
export type UpdateStockThresholdsMutationResult = Apollo.MutationResult<Types.UpdateStockThresholdsMutation>;
export type UpdateStockThresholdsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateStockThresholdsMutation, Types.UpdateStockThresholdsMutationVariables>;