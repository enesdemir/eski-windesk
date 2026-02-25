import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SlaPenaltyEquationsDocument = gql`
    query SlaPenaltyEquations($where: SLAPenaltyEquationWhere) @api(name: generalWorkspace) {
  slaPenaltyEquations(where: $where) {
    equation
    id
    isDeleted
    name
    formulaType
    minMaxMap
  }
}
    `;

/**
 * __useSlaPenaltyEquationsQuery__
 *
 * To run a query within a React component, call `useSlaPenaltyEquationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSlaPenaltyEquationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSlaPenaltyEquationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSlaPenaltyEquationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SlaPenaltyEquationsQuery, Types.SlaPenaltyEquationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SlaPenaltyEquationsQuery, Types.SlaPenaltyEquationsQueryVariables>(SlaPenaltyEquationsDocument, options);
      }
export function useSlaPenaltyEquationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SlaPenaltyEquationsQuery, Types.SlaPenaltyEquationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SlaPenaltyEquationsQuery, Types.SlaPenaltyEquationsQueryVariables>(SlaPenaltyEquationsDocument, options);
        }
export type SlaPenaltyEquationsQueryHookResult = ReturnType<typeof useSlaPenaltyEquationsQuery>;
export type SlaPenaltyEquationsLazyQueryHookResult = ReturnType<typeof useSlaPenaltyEquationsLazyQuery>;
export type SlaPenaltyEquationsQueryResult = Apollo.QueryResult<Types.SlaPenaltyEquationsQuery, Types.SlaPenaltyEquationsQueryVariables>;