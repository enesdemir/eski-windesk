import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const LocationDocument = gql`
    query LOCATION($blocksWhere: BlockWhere, $buildingsWhere: BuildingWhere, $floorswhere: FloorWhere, $spaceswhere: SpaceWhere, $zoneswhere: ZoneWhere, $jointSpaceswhere: JointSpaceWhere, $wareHouseswhere: WareHouseWhere) @api(name: generalFacility) {
  blocks(where: $blocksWhere) {
    id
    name
  }
  buildings(where: $buildingsWhere) {
    id
    name
  }
  floors(where: $floorswhere) {
    id
    name
  }
  spaces(where: $spaceswhere) {
    id
    name
    createdByContacts {
      givenName
    }
  }
  zones(where: $zoneswhere) {
    id
    name
  }
  jointSpaces(where: $jointSpaceswhere) {
    id
    name
  }
  wareHouses(where: $wareHouseswhere) {
    id
    name
  }
}
    `;

/**
 * __useLocationQuery__
 *
 * To run a query within a React component, call `useLocationQuery` and pass it any options that fit your needs.
 * When your component renders, `useLocationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useLocationQuery({
 *   variables: {
 *      blocksWhere: // value for 'blocksWhere'
 *      buildingsWhere: // value for 'buildingsWhere'
 *      floorswhere: // value for 'floorswhere'
 *      spaceswhere: // value for 'spaceswhere'
 *      zoneswhere: // value for 'zoneswhere'
 *      jointSpaceswhere: // value for 'jointSpaceswhere'
 *      wareHouseswhere: // value for 'wareHouseswhere'
 *   },
 * });
 */
export function useLocationQuery(baseOptions?: Apollo.QueryHookOptions<Types.LocationQuery, Types.LocationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.LocationQuery, Types.LocationQueryVariables>(LocationDocument, options);
      }
export function useLocationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.LocationQuery, Types.LocationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.LocationQuery, Types.LocationQueryVariables>(LocationDocument, options);
        }
export type LocationQueryHookResult = ReturnType<typeof useLocationQuery>;
export type LocationLazyQueryHookResult = ReturnType<typeof useLocationLazyQuery>;
export type LocationQueryResult = Apollo.QueryResult<Types.LocationQuery, Types.LocationQueryVariables>;