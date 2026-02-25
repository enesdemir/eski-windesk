import * as Types from '../../types/facility.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WareHousesDocument = gql`
    query WareHouses @api(name: facility) {
  wareHouses {
    id
    labels
    properties {
      name
      canDisplay
      isDeleted
      canDelete
      description
      endHour
      startHour
      createdBy
      fifoLifo
      structureType
      className
      trId
      tag
      area
      volume
      width
      length
      height
      updatedAt
      createdAt
      type
      userReferenceId
      wareHouseCode
    }
    location {
      id
      labels
      name
    }
  }
}
    `;

/**
 * __useWareHousesQuery__
 *
 * To run a query within a React component, call `useWareHousesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWareHousesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWareHousesQuery({
 *   variables: {
 *   },
 * });
 */
export function useWareHousesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WareHousesQuery, Types.WareHousesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WareHousesQuery, Types.WareHousesQueryVariables>(WareHousesDocument, options);
      }
export function useWareHousesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WareHousesQuery, Types.WareHousesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WareHousesQuery, Types.WareHousesQueryVariables>(WareHousesDocument, options);
        }
export type WareHousesQueryHookResult = ReturnType<typeof useWareHousesQuery>;
export type WareHousesLazyQueryHookResult = ReturnType<typeof useWareHousesLazyQuery>;
export type WareHousesQueryResult = Apollo.QueryResult<Types.WareHousesQuery, Types.WareHousesQueryVariables>;
export const WareHouseDocument = gql`
    query WareHouse($wareHouseId: Int!) @api(name: facility) {
  wareHouse(id: $wareHouseId) {
    id
    labels
    properties {
      name
      canDisplay
      isDeleted
      canDelete
      description
      endHour
      startHour
      createdBy
      fifoLifo
      structureType
      className
      trId
      tag
      area
      volume
      width
      length
      height
      updatedAt
      createdAt
      type
      userReferenceId
      wareHouseCode
    }
    materials {
      id
      labels
      properties {
        name
        canDisplay
        isDeleted
        canDelete
        description
        trId
        tag
        count
        updatedAt
        createdAt
        type
        measurementUnit
        referenceId
      }
    }
    location {
      id
      labels
      name
    }
  }
}
    `;

/**
 * __useWareHouseQuery__
 *
 * To run a query within a React component, call `useWareHouseQuery` and pass it any options that fit your needs.
 * When your component renders, `useWareHouseQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWareHouseQuery({
 *   variables: {
 *      wareHouseId: // value for 'wareHouseId'
 *   },
 * });
 */
export function useWareHouseQuery(baseOptions: Apollo.QueryHookOptions<Types.WareHouseQuery, Types.WareHouseQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WareHouseQuery, Types.WareHouseQueryVariables>(WareHouseDocument, options);
      }
export function useWareHouseLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WareHouseQuery, Types.WareHouseQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WareHouseQuery, Types.WareHouseQueryVariables>(WareHouseDocument, options);
        }
export type WareHouseQueryHookResult = ReturnType<typeof useWareHouseQuery>;
export type WareHouseLazyQueryHookResult = ReturnType<typeof useWareHouseLazyQuery>;
export type WareHouseQueryResult = Apollo.QueryResult<Types.WareHouseQuery, Types.WareHouseQueryVariables>;