import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EvaluateSchedulerOccurrenceDatesDocument = gql`
    query EvaluateSchedulerOccurrenceDates($createSchedulerInput: CreateSchedulerInput) @api(name: workspace) {
  evaluateSchedulerOccurrenceDates(createSchedulerInput: $createSchedulerInput)
}
    `;

/**
 * __useEvaluateSchedulerOccurrenceDatesQuery__
 *
 * To run a query within a React component, call `useEvaluateSchedulerOccurrenceDatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEvaluateSchedulerOccurrenceDatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEvaluateSchedulerOccurrenceDatesQuery({
 *   variables: {
 *      createSchedulerInput: // value for 'createSchedulerInput'
 *   },
 * });
 */
export function useEvaluateSchedulerOccurrenceDatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EvaluateSchedulerOccurrenceDatesQuery, Types.EvaluateSchedulerOccurrenceDatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EvaluateSchedulerOccurrenceDatesQuery, Types.EvaluateSchedulerOccurrenceDatesQueryVariables>(EvaluateSchedulerOccurrenceDatesDocument, options);
      }
export function useEvaluateSchedulerOccurrenceDatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EvaluateSchedulerOccurrenceDatesQuery, Types.EvaluateSchedulerOccurrenceDatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EvaluateSchedulerOccurrenceDatesQuery, Types.EvaluateSchedulerOccurrenceDatesQueryVariables>(EvaluateSchedulerOccurrenceDatesDocument, options);
        }
export type EvaluateSchedulerOccurrenceDatesQueryHookResult = ReturnType<typeof useEvaluateSchedulerOccurrenceDatesQuery>;
export type EvaluateSchedulerOccurrenceDatesLazyQueryHookResult = ReturnType<typeof useEvaluateSchedulerOccurrenceDatesLazyQuery>;
export type EvaluateSchedulerOccurrenceDatesQueryResult = Apollo.QueryResult<Types.EvaluateSchedulerOccurrenceDatesQuery, Types.EvaluateSchedulerOccurrenceDatesQueryVariables>;