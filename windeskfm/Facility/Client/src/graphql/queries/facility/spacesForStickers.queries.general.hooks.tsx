import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SpacesForStickersDocument = gql`
    query SpacesForStickers($where: SpaceWhere) @api(name: generalFacility) {
  spaces(where: $where) {
    id
    name
    architecturalCode
  }
}
    `;

/**
 * __useSpacesForStickersQuery__
 *
 * To run a query within a React component, call `useSpacesForStickersQuery` and pass it any options that fit your needs.
 * When your component renders, `useSpacesForStickersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSpacesForStickersQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSpacesForStickersQuery(baseOptions?: Apollo.QueryHookOptions<Types.SpacesForStickersQuery, Types.SpacesForStickersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SpacesForStickersQuery, Types.SpacesForStickersQueryVariables>(SpacesForStickersDocument, options);
      }
export function useSpacesForStickersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SpacesForStickersQuery, Types.SpacesForStickersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SpacesForStickersQuery, Types.SpacesForStickersQueryVariables>(SpacesForStickersDocument, options);
        }
export type SpacesForStickersQueryHookResult = ReturnType<typeof useSpacesForStickersQuery>;
export type SpacesForStickersLazyQueryHookResult = ReturnType<typeof useSpacesForStickersLazyQuery>;
export type SpacesForStickersQueryResult = Apollo.QueryResult<Types.SpacesForStickersQuery, Types.SpacesForStickersQueryVariables>;
export const SpaceDetailsForStickerDocument = gql`
    query SpaceDetailsForSticker($where: SpaceWhere) @api(name: generalFacility) {
  spaces(where: $where) {
    id
    name
    key
    code
    architecturalCode
    architecturalName
    description
    grossArea
    netArea
    usableHeight
    roomTag
    phoneNumbers
    floorOfSpace {
      name
      key
      blockOfFloor {
        name
        key
        buildingOfBlock {
          name
          key
        }
      }
    }
    usageBySpaceUsageTypes {
      name
    }
    statusByFacilityStatuses {
      name
    }
  }
}
    `;

/**
 * __useSpaceDetailsForStickerQuery__
 *
 * To run a query within a React component, call `useSpaceDetailsForStickerQuery` and pass it any options that fit your needs.
 * When your component renders, `useSpaceDetailsForStickerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSpaceDetailsForStickerQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSpaceDetailsForStickerQuery(baseOptions?: Apollo.QueryHookOptions<Types.SpaceDetailsForStickerQuery, Types.SpaceDetailsForStickerQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SpaceDetailsForStickerQuery, Types.SpaceDetailsForStickerQueryVariables>(SpaceDetailsForStickerDocument, options);
      }
export function useSpaceDetailsForStickerLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SpaceDetailsForStickerQuery, Types.SpaceDetailsForStickerQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SpaceDetailsForStickerQuery, Types.SpaceDetailsForStickerQueryVariables>(SpaceDetailsForStickerDocument, options);
        }
export type SpaceDetailsForStickerQueryHookResult = ReturnType<typeof useSpaceDetailsForStickerQuery>;
export type SpaceDetailsForStickerLazyQueryHookResult = ReturnType<typeof useSpaceDetailsForStickerLazyQuery>;
export type SpaceDetailsForStickerQueryResult = Apollo.QueryResult<Types.SpaceDetailsForStickerQuery, Types.SpaceDetailsForStickerQueryVariables>;