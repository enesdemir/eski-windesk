import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const FloorPlansDocument = gql`
    query FloorPlans($where: MappedSpaceWhere, $floorPlansWhere2: FloorPlanWhere) @api(name: generalFacility) {
  floorPlans(where: $floorPlansWhere2) {
    planSpaceId
    mappedSpaces(where: $where) {
      coordinates
      id
      space {
        id
        name
      }
      sqft
      isDeleted
    }
  }
}
    `;

/**
 * __useFloorPlansQuery__
 *
 * To run a query within a React component, call `useFloorPlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useFloorPlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFloorPlansQuery({
 *   variables: {
 *      where: // value for 'where'
 *      floorPlansWhere2: // value for 'floorPlansWhere2'
 *   },
 * });
 */
export function useFloorPlansQuery(baseOptions?: Apollo.QueryHookOptions<Types.FloorPlansQuery, Types.FloorPlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FloorPlansQuery, Types.FloorPlansQueryVariables>(FloorPlansDocument, options);
      }
export function useFloorPlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FloorPlansQuery, Types.FloorPlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FloorPlansQuery, Types.FloorPlansQueryVariables>(FloorPlansDocument, options);
        }
export type FloorPlansQueryHookResult = ReturnType<typeof useFloorPlansQuery>;
export type FloorPlansLazyQueryHookResult = ReturnType<typeof useFloorPlansLazyQuery>;
export type FloorPlansQueryResult = Apollo.QueryResult<Types.FloorPlansQuery, Types.FloorPlansQueryVariables>;