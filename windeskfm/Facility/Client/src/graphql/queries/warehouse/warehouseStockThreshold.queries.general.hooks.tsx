import * as Types from '../../types/warehouse.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StockThresholdsDocument = gql`
    query StockThresholds($where: StockThresholdWhere, $options: StockThresholdOptions) @api(name: generalWarehouse) {
  stockThresholds(where: $where, options: $options) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    min
    max
    critic
    alarm
    Warehouse {
      uid
      name
    }
    Assets {
      LOT
      uid
      type
      referenceId
    }
  }
}
    `;

/**
 * __useStockThresholdsQuery__
 *
 * To run a query within a React component, call `useStockThresholdsQuery` and pass it any options that fit your needs.
 * When your component renders, `useStockThresholdsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStockThresholdsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useStockThresholdsQuery(baseOptions?: Apollo.QueryHookOptions<Types.StockThresholdsQuery, Types.StockThresholdsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.StockThresholdsQuery, Types.StockThresholdsQueryVariables>(StockThresholdsDocument, options);
      }
export function useStockThresholdsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.StockThresholdsQuery, Types.StockThresholdsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.StockThresholdsQuery, Types.StockThresholdsQueryVariables>(StockThresholdsDocument, options);
        }
export type StockThresholdsQueryHookResult = ReturnType<typeof useStockThresholdsQuery>;
export type StockThresholdsLazyQueryHookResult = ReturnType<typeof useStockThresholdsLazyQuery>;
export type StockThresholdsQueryResult = Apollo.QueryResult<Types.StockThresholdsQuery, Types.StockThresholdsQueryVariables>;