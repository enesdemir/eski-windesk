import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StatesOfWorkFlowDocument = gql`
    query StatesOfWorkFlow($statesOfWorkFlowId: Int!) @api(name: workspace) {
  statesOfWorkFlow(id: $statesOfWorkFlowId) {
    states {
      id
      name
    }
  }
}
    `;

/**
 * __useStatesOfWorkFlowQuery__
 *
 * To run a query within a React component, call `useStatesOfWorkFlowQuery` and pass it any options that fit your needs.
 * When your component renders, `useStatesOfWorkFlowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStatesOfWorkFlowQuery({
 *   variables: {
 *      statesOfWorkFlowId: // value for 'statesOfWorkFlowId'
 *   },
 * });
 */
export function useStatesOfWorkFlowQuery(baseOptions: Apollo.QueryHookOptions<Types.StatesOfWorkFlowQuery, Types.StatesOfWorkFlowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.StatesOfWorkFlowQuery, Types.StatesOfWorkFlowQueryVariables>(StatesOfWorkFlowDocument, options);
      }
export function useStatesOfWorkFlowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.StatesOfWorkFlowQuery, Types.StatesOfWorkFlowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.StatesOfWorkFlowQuery, Types.StatesOfWorkFlowQueryVariables>(StatesOfWorkFlowDocument, options);
        }
export type StatesOfWorkFlowQueryHookResult = ReturnType<typeof useStatesOfWorkFlowQuery>;
export type StatesOfWorkFlowLazyQueryHookResult = ReturnType<typeof useStatesOfWorkFlowLazyQuery>;
export type StatesOfWorkFlowQueryResult = Apollo.QueryResult<Types.StatesOfWorkFlowQuery, Types.StatesOfWorkFlowQueryVariables>;
export const StatesOfWorkSpaceDocument = gql`
    query StatesOfWorkSpace($statesOfWorkSpaceId: Int!) @api(name: workspace) {
  statesOfWorkSpace(id: $statesOfWorkSpaceId) {
    states {
      name
      id
    }
  }
}
    `;

/**
 * __useStatesOfWorkSpaceQuery__
 *
 * To run a query within a React component, call `useStatesOfWorkSpaceQuery` and pass it any options that fit your needs.
 * When your component renders, `useStatesOfWorkSpaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStatesOfWorkSpaceQuery({
 *   variables: {
 *      statesOfWorkSpaceId: // value for 'statesOfWorkSpaceId'
 *   },
 * });
 */
export function useStatesOfWorkSpaceQuery(baseOptions: Apollo.QueryHookOptions<Types.StatesOfWorkSpaceQuery, Types.StatesOfWorkSpaceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.StatesOfWorkSpaceQuery, Types.StatesOfWorkSpaceQueryVariables>(StatesOfWorkSpaceDocument, options);
      }
export function useStatesOfWorkSpaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.StatesOfWorkSpaceQuery, Types.StatesOfWorkSpaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.StatesOfWorkSpaceQuery, Types.StatesOfWorkSpaceQueryVariables>(StatesOfWorkSpaceDocument, options);
        }
export type StatesOfWorkSpaceQueryHookResult = ReturnType<typeof useStatesOfWorkSpaceQuery>;
export type StatesOfWorkSpaceLazyQueryHookResult = ReturnType<typeof useStatesOfWorkSpaceLazyQuery>;
export type StatesOfWorkSpaceQueryResult = Apollo.QueryResult<Types.StatesOfWorkSpaceQuery, Types.StatesOfWorkSpaceQueryVariables>;