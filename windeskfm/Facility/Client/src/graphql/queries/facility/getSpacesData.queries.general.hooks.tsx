import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const BuildingsDocument = gql`
    query Buildings($where: SpaceWhere, $options: SpaceOptions) @api(name: generalFacility) {
  buildings {
    id
    name
    key
    blocksOfBuilding {
      name
      id
      key
      floorsOfBlocks {
        id
        key
        name
        spacesOfFloors(where: $where, options: $options) {
          name
          key
          id
        }
      }
    }
    floorsOfBuilding {
      id
      key
      name
      spacesOfFloors(where: $where) {
        name
        key
        id
      }
    }
  }
}
    `;

/**
 * __useBuildingsQuery__
 *
 * To run a query within a React component, call `useBuildingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useBuildingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBuildingsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useBuildingsQuery(baseOptions?: Apollo.QueryHookOptions<Types.BuildingsQuery, Types.BuildingsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.BuildingsQuery, Types.BuildingsQueryVariables>(BuildingsDocument, options);
      }
export function useBuildingsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.BuildingsQuery, Types.BuildingsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.BuildingsQuery, Types.BuildingsQueryVariables>(BuildingsDocument, options);
        }
export type BuildingsQueryHookResult = ReturnType<typeof useBuildingsQuery>;
export type BuildingsLazyQueryHookResult = ReturnType<typeof useBuildingsLazyQuery>;
export type BuildingsQueryResult = Apollo.QueryResult<Types.BuildingsQuery, Types.BuildingsQueryVariables>;
export const LocationsDocument = gql`
    query Locations($where: SpaceWhere, $floorOfSpaceWhere2: FloorWhere, $blockOfFloorWhere2: BlockWhere, $buildingOfBlockWhere2: BuildingWhere, $buildingOfFloorWhere2: BuildingWhere) @api(name: generalFacility) {
  spaces(where: $where) {
    id
    name
    key
    labels
    architecturalCode
    architecturalName
    code
    floorOfSpace(where: $floorOfSpaceWhere2) {
      id
      name
      key
      labels
      blockOfFloor(where: $blockOfFloorWhere2) {
        id
        name
        key
        labels
        buildingOfBlock(where: $buildingOfBlockWhere2) {
          id
          name
          key
          labels
        }
      }
      buildingOfFloor(where: $buildingOfFloorWhere2) {
        id
        name
        key
        labels
      }
    }
  }
}
    `;

/**
 * __useLocationsQuery__
 *
 * To run a query within a React component, call `useLocationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useLocationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useLocationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      floorOfSpaceWhere2: // value for 'floorOfSpaceWhere2'
 *      blockOfFloorWhere2: // value for 'blockOfFloorWhere2'
 *      buildingOfBlockWhere2: // value for 'buildingOfBlockWhere2'
 *      buildingOfFloorWhere2: // value for 'buildingOfFloorWhere2'
 *   },
 * });
 */
export function useLocationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.LocationsQuery, Types.LocationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.LocationsQuery, Types.LocationsQueryVariables>(LocationsDocument, options);
      }
export function useLocationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.LocationsQuery, Types.LocationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.LocationsQuery, Types.LocationsQueryVariables>(LocationsDocument, options);
        }
export type LocationsQueryHookResult = ReturnType<typeof useLocationsQuery>;
export type LocationsLazyQueryHookResult = ReturnType<typeof useLocationsLazyQuery>;
export type LocationsQueryResult = Apollo.QueryResult<Types.LocationsQuery, Types.LocationsQueryVariables>;
export const RoomsDocument = gql`
    query Rooms($where: SpaceWhere, $floorOfSpaceWhere2: FloorWhere, $blockOfFloorWhere2: BlockWhere, $buildingOfBlockWhere2: BuildingWhere, $buildingOfFloorWhere2: BuildingWhere, $categoryConnectionWhere2: SpaceCategoryConnectionWhere, $statusByFacilityStatusesConnectionWhere2: SpaceStatusByFacilityStatusesConnectionWhere, $options: SpaceOptions) @api(name: generalFacility) {
  spaces(where: $where, options: $options) {
    id
    name
    key
    labels
    grossArea
    netArea
    usableHeight
    architecturalCode
    architecturalName
    code
    categoryConnection(where: $categoryConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
    floorOfSpace(where: $floorOfSpaceWhere2) {
      id
      name
      key
      labels
      blockOfFloor(where: $blockOfFloorWhere2) {
        id
        name
        key
        labels
        buildingOfBlock(where: $buildingOfBlockWhere2) {
          id
          name
          key
          labels
        }
      }
      buildingOfFloor(where: $buildingOfFloorWhere2) {
        id
        name
        key
        labels
      }
    }
    statusByFacilityStatusesConnection(
      where: $statusByFacilityStatusesConnectionWhere2
    ) {
      edges {
        node {
          name
          code
        }
      }
    }
  }
}
    `;

/**
 * __useRoomsQuery__
 *
 * To run a query within a React component, call `useRoomsQuery` and pass it any options that fit your needs.
 * When your component renders, `useRoomsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useRoomsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      floorOfSpaceWhere2: // value for 'floorOfSpaceWhere2'
 *      blockOfFloorWhere2: // value for 'blockOfFloorWhere2'
 *      buildingOfBlockWhere2: // value for 'buildingOfBlockWhere2'
 *      buildingOfFloorWhere2: // value for 'buildingOfFloorWhere2'
 *      categoryConnectionWhere2: // value for 'categoryConnectionWhere2'
 *      statusByFacilityStatusesConnectionWhere2: // value for 'statusByFacilityStatusesConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useRoomsQuery(baseOptions?: Apollo.QueryHookOptions<Types.RoomsQuery, Types.RoomsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.RoomsQuery, Types.RoomsQueryVariables>(RoomsDocument, options);
      }
export function useRoomsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.RoomsQuery, Types.RoomsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.RoomsQuery, Types.RoomsQueryVariables>(RoomsDocument, options);
        }
export type RoomsQueryHookResult = ReturnType<typeof useRoomsQuery>;
export type RoomsLazyQueryHookResult = ReturnType<typeof useRoomsLazyQuery>;
export type RoomsQueryResult = Apollo.QueryResult<Types.RoomsQuery, Types.RoomsQueryVariables>;
export const SpacesDocument = gql`
    query Spaces($where: SpaceWhere, $options: SpaceOptions) {
  spaces(where: $where, options: $options) {
    code
    name
  }
}
    `;

/**
 * __useSpacesQuery__
 *
 * To run a query within a React component, call `useSpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useSpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SpacesQuery, Types.SpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SpacesQuery, Types.SpacesQueryVariables>(SpacesDocument, options);
      }
export function useSpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SpacesQuery, Types.SpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SpacesQuery, Types.SpacesQueryVariables>(SpacesDocument, options);
        }
export type SpacesQueryHookResult = ReturnType<typeof useSpacesQuery>;
export type SpacesLazyQueryHookResult = ReturnType<typeof useSpacesLazyQuery>;
export type SpacesQueryResult = Apollo.QueryResult<Types.SpacesQuery, Types.SpacesQueryVariables>;