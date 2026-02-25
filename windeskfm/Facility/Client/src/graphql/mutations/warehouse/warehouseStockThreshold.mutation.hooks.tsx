import * as Types from '../../types/warehouse.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StockThresholdDocument = gql`
    mutation StockThreshold($input: StockThresholdInput) @api(name: warehouse) {
  StockThreshold(input: $input) {
    data {
      min
      max
      critic
      alarm
      WarehouseUid
      AssetUid
    }
    success
    message
    statusCode
  }
}
    `;
export type StockThresholdMutationFn = Apollo.MutationFunction<Types.StockThresholdMutation, Types.StockThresholdMutationVariables>;

/**
 * __useStockThresholdMutation__
 *
 * To run a mutation, you first call `useStockThresholdMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useStockThresholdMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [stockThresholdMutation, { data, loading, error }] = useStockThresholdMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useStockThresholdMutation(baseOptions?: Apollo.MutationHookOptions<Types.StockThresholdMutation, Types.StockThresholdMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.StockThresholdMutation, Types.StockThresholdMutationVariables>(StockThresholdDocument, options);
      }
export type StockThresholdMutationHookResult = ReturnType<typeof useStockThresholdMutation>;
export type StockThresholdMutationResult = Apollo.MutationResult<Types.StockThresholdMutation>;
export type StockThresholdMutationOptions = Apollo.BaseMutationOptions<Types.StockThresholdMutation, Types.StockThresholdMutationVariables>;