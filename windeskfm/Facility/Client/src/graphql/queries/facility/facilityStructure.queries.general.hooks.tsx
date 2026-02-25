import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetBuildingsDocument = gql`
    query GetBuildings($where: BuildingWhere, $options: BuildingOptions, $blocksOfBuildingConnectionWhere2: BuildingBlocksOfBuildingConnectionWhere, $floorsOfBuildingConnectionWhere2: BuildingFloorsOfBuildingConnectionWhere) @api(name: generalFacility) {
  buildings(where: $where, options: $options) {
    id
    name
    key
    blocksOfBuildingConnection(where: $blocksOfBuildingConnectionWhere2) {
      totalCount
    }
    floorsOfBuildingConnection(where: $floorsOfBuildingConnectionWhere2) {
      totalCount
    }
  }
}
    `;

/**
 * __useGetBuildingsQuery__
 *
 * To run a query within a React component, call `useGetBuildingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBuildingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBuildingsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      blocksOfBuildingConnectionWhere2: // value for 'blocksOfBuildingConnectionWhere2'
 *      floorsOfBuildingConnectionWhere2: // value for 'floorsOfBuildingConnectionWhere2'
 *   },
 * });
 */
export function useGetBuildingsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetBuildingsQuery, Types.GetBuildingsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetBuildingsQuery, Types.GetBuildingsQueryVariables>(GetBuildingsDocument, options);
      }
export function useGetBuildingsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetBuildingsQuery, Types.GetBuildingsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetBuildingsQuery, Types.GetBuildingsQueryVariables>(GetBuildingsDocument, options);
        }
export type GetBuildingsQueryHookResult = ReturnType<typeof useGetBuildingsQuery>;
export type GetBuildingsLazyQueryHookResult = ReturnType<typeof useGetBuildingsLazyQuery>;
export type GetBuildingsQueryResult = Apollo.QueryResult<Types.GetBuildingsQuery, Types.GetBuildingsQueryVariables>;
export const GetBuildingDocument = gql`
    query GetBuilding($where: BuildingWhere, $blocksOfBuildingWhere2: BlockWhere, $floorsOfBuildingWhere2: FloorWhere) @api(name: generalFacility) {
  buildings(where: $where) {
    id
    name
    key
    blocksOfBuilding(where: $blocksOfBuildingWhere2) {
      id
      name
      key
      floorsOfBlocksConnection {
        totalCount
      }
    }
    floorsOfBuilding(where: $floorsOfBuildingWhere2) {
      id
      name
      key
      spacesOfFloorsConnection {
        totalCount
      }
    }
  }
}
    `;

/**
 * __useGetBuildingQuery__
 *
 * To run a query within a React component, call `useGetBuildingQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBuildingQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBuildingQuery({
 *   variables: {
 *      where: // value for 'where'
 *      blocksOfBuildingWhere2: // value for 'blocksOfBuildingWhere2'
 *      floorsOfBuildingWhere2: // value for 'floorsOfBuildingWhere2'
 *   },
 * });
 */
export function useGetBuildingQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetBuildingQuery, Types.GetBuildingQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetBuildingQuery, Types.GetBuildingQueryVariables>(GetBuildingDocument, options);
      }
export function useGetBuildingLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetBuildingQuery, Types.GetBuildingQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetBuildingQuery, Types.GetBuildingQueryVariables>(GetBuildingDocument, options);
        }
export type GetBuildingQueryHookResult = ReturnType<typeof useGetBuildingQuery>;
export type GetBuildingLazyQueryHookResult = ReturnType<typeof useGetBuildingLazyQuery>;
export type GetBuildingQueryResult = Apollo.QueryResult<Types.GetBuildingQuery, Types.GetBuildingQueryVariables>;
export const GetBlockDocument = gql`
    query GetBlock($where: BlockWhere, $floorsOfBlocksWhere2: FloorWhere, $spacesOfFloorsConnectionWhere2: FloorSpacesOfFloorsConnectionWhere) @api(name: generalFacility) {
  blocks(where: $where) {
    id
    name
    key
    floorsOfBlocks(where: $floorsOfBlocksWhere2) {
      id
      name
      key
      spacesOfFloorsConnection(where: $spacesOfFloorsConnectionWhere2) {
        totalCount
      }
    }
  }
}
    `;

/**
 * __useGetBlockQuery__
 *
 * To run a query within a React component, call `useGetBlockQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBlockQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBlockQuery({
 *   variables: {
 *      where: // value for 'where'
 *      floorsOfBlocksWhere2: // value for 'floorsOfBlocksWhere2'
 *      spacesOfFloorsConnectionWhere2: // value for 'spacesOfFloorsConnectionWhere2'
 *   },
 * });
 */
export function useGetBlockQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetBlockQuery, Types.GetBlockQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetBlockQuery, Types.GetBlockQueryVariables>(GetBlockDocument, options);
      }
export function useGetBlockLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetBlockQuery, Types.GetBlockQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetBlockQuery, Types.GetBlockQueryVariables>(GetBlockDocument, options);
        }
export type GetBlockQueryHookResult = ReturnType<typeof useGetBlockQuery>;
export type GetBlockLazyQueryHookResult = ReturnType<typeof useGetBlockLazyQuery>;
export type GetBlockQueryResult = Apollo.QueryResult<Types.GetBlockQuery, Types.GetBlockQueryVariables>;
export const GetFloorDocument = gql`
    query GetFloor($where: FloorWhere, $spacesOfFloorsWhere2: SpaceWhere) @api(name: generalFacility) {
  floors(where: $where) {
    spacesOfFloors(where: $spacesOfFloorsWhere2) {
      id
      name
      key
      blocked
      canRent
      grossArea
      netArea
      createdAt
      updatedOn
      statusByFacilityStatuses {
        name
        language
      }
      category {
        name
        language
      }
      mergedSpace {
        key
      }
      dividedSpaceInto {
        key
      }
    }
  }
}
    `;

/**
 * __useGetFloorQuery__
 *
 * To run a query within a React component, call `useGetFloorQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetFloorQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetFloorQuery({
 *   variables: {
 *      where: // value for 'where'
 *      spacesOfFloorsWhere2: // value for 'spacesOfFloorsWhere2'
 *   },
 * });
 */
export function useGetFloorQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetFloorQuery, Types.GetFloorQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetFloorQuery, Types.GetFloorQueryVariables>(GetFloorDocument, options);
      }
export function useGetFloorLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetFloorQuery, Types.GetFloorQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetFloorQuery, Types.GetFloorQueryVariables>(GetFloorDocument, options);
        }
export type GetFloorQueryHookResult = ReturnType<typeof useGetFloorQuery>;
export type GetFloorLazyQueryHookResult = ReturnType<typeof useGetFloorLazyQuery>;
export type GetFloorQueryResult = Apollo.QueryResult<Types.GetFloorQuery, Types.GetFloorQueryVariables>;
export const GetSpaceDocument = gql`
    query GetSpace($where: SpaceWhere, $spacesConnectionWhere2: SpaceWhere, $options: SpaceOptions) @api(name: generalFacility) {
  spaces(where: $where, options: $options) {
    id
    name
    key
    blocked
    canRent
    grossArea
    netArea
    createdAt
    updatedOn
    architecturalCode
    statusByFacilityStatuses {
      name
      language
    }
    category {
      name
      language
    }
    mergedSpace {
      key
    }
    dividedSpaceInto {
      key
    }
  }
  spacesConnection(where: $spacesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useGetSpaceQuery__
 *
 * To run a query within a React component, call `useGetSpaceQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSpaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSpaceQuery({
 *   variables: {
 *      where: // value for 'where'
 *      spacesConnectionWhere2: // value for 'spacesConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useGetSpaceQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSpaceQuery, Types.GetSpaceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSpaceQuery, Types.GetSpaceQueryVariables>(GetSpaceDocument, options);
      }
export function useGetSpaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSpaceQuery, Types.GetSpaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSpaceQuery, Types.GetSpaceQueryVariables>(GetSpaceDocument, options);
        }
export type GetSpaceQueryHookResult = ReturnType<typeof useGetSpaceQuery>;
export type GetSpaceLazyQueryHookResult = ReturnType<typeof useGetSpaceLazyQuery>;
export type GetSpaceQueryResult = Apollo.QueryResult<Types.GetSpaceQuery, Types.GetSpaceQueryVariables>;