import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetSubSlaExpectedTimeDurationAndCountFlagDocument = gql`
    query GetSubSlaExpectedTimeDurationAndCountFlag($taskId: String, $stateId: String) @api(name: workspace) {
  getSubSlaExpectedTimeDurationAndCountFlag(taskId: $taskId, stateId: $stateId) {
    expectedSubSlaEndTime
    isPassiveTime
    remainingRealTime
    remainingTotalTime
  }
}
    `;

/**
 * __useGetSubSlaExpectedTimeDurationAndCountFlagQuery__
 *
 * To run a query within a React component, call `useGetSubSlaExpectedTimeDurationAndCountFlagQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSubSlaExpectedTimeDurationAndCountFlagQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSubSlaExpectedTimeDurationAndCountFlagQuery({
 *   variables: {
 *      taskId: // value for 'taskId'
 *      stateId: // value for 'stateId'
 *   },
 * });
 */
export function useGetSubSlaExpectedTimeDurationAndCountFlagQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSubSlaExpectedTimeDurationAndCountFlagQuery, Types.GetSubSlaExpectedTimeDurationAndCountFlagQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSubSlaExpectedTimeDurationAndCountFlagQuery, Types.GetSubSlaExpectedTimeDurationAndCountFlagQueryVariables>(GetSubSlaExpectedTimeDurationAndCountFlagDocument, options);
      }
export function useGetSubSlaExpectedTimeDurationAndCountFlagLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSubSlaExpectedTimeDurationAndCountFlagQuery, Types.GetSubSlaExpectedTimeDurationAndCountFlagQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSubSlaExpectedTimeDurationAndCountFlagQuery, Types.GetSubSlaExpectedTimeDurationAndCountFlagQueryVariables>(GetSubSlaExpectedTimeDurationAndCountFlagDocument, options);
        }
export type GetSubSlaExpectedTimeDurationAndCountFlagQueryHookResult = ReturnType<typeof useGetSubSlaExpectedTimeDurationAndCountFlagQuery>;
export type GetSubSlaExpectedTimeDurationAndCountFlagLazyQueryHookResult = ReturnType<typeof useGetSubSlaExpectedTimeDurationAndCountFlagLazyQuery>;
export type GetSubSlaExpectedTimeDurationAndCountFlagQueryResult = Apollo.QueryResult<Types.GetSubSlaExpectedTimeDurationAndCountFlagQuery, Types.GetSubSlaExpectedTimeDurationAndCountFlagQueryVariables>;