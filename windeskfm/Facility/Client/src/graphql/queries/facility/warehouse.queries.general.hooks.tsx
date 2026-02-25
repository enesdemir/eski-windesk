import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WareHousesDocument = gql`
    query WareHouses($options: WareHouseOptions, $where: WareHouseWhere, $wareHousesAggregateWhere2: WareHouseWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere) @api(name: generalFacility) {
  wareHouses(options: $options, where: $where) {
    name
    wareHouseCode
    type
    fifoLifo
    description
    id
    labels
    volume
    area
    canDelete
    canDisplay
    className
    createdAt
    createdBy
    endHour
    startHour
    key
    Images(where: $imagesWhere2) {
      name
      url
      main
      isDeleted
      id
    }
    Documents(where: $documentsWhere2) {
      name
      url
      isDeleted
      id
    }
    storedInSpares {
      count
    }
    IsABuilding {
      id
      name
      labels
    }
    IsAFloor {
      id
      labels
      name
    }
    IsASpace {
      id
      name
      labels
    }
    IsAJointSpace {
      id
      name
      labels
    }
    locationType
    authorizedGroupId
    Location
  }
  wareHousesAggregate(where: $wareHousesAggregateWhere2) {
    count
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
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      wareHousesAggregateWhere2: // value for 'wareHousesAggregateWhere2'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      imagesWhere2: // value for 'imagesWhere2'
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
export const WareHouseMaterialDocument = gql`
    query WareHouseMaterial($where: WareHouseWhere) @api(name: generalFacility) {
  wareHouses(where: $where) {
    id
    name
    storedInSparesConnection {
      edges {
        amount
        reserved
        node {
          spareOriginal
        }
      }
    }
  }
}
    `;

/**
 * __useWareHouseMaterialQuery__
 *
 * To run a query within a React component, call `useWareHouseMaterialQuery` and pass it any options that fit your needs.
 * When your component renders, `useWareHouseMaterialQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWareHouseMaterialQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useWareHouseMaterialQuery(baseOptions?: Apollo.QueryHookOptions<Types.WareHouseMaterialQuery, Types.WareHouseMaterialQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WareHouseMaterialQuery, Types.WareHouseMaterialQueryVariables>(WareHouseMaterialDocument, options);
      }
export function useWareHouseMaterialLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WareHouseMaterialQuery, Types.WareHouseMaterialQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WareHouseMaterialQuery, Types.WareHouseMaterialQueryVariables>(WareHouseMaterialDocument, options);
        }
export type WareHouseMaterialQueryHookResult = ReturnType<typeof useWareHouseMaterialQuery>;
export type WareHouseMaterialLazyQueryHookResult = ReturnType<typeof useWareHouseMaterialLazyQuery>;
export type WareHouseMaterialQueryResult = Apollo.QueryResult<Types.WareHouseMaterialQuery, Types.WareHouseMaterialQueryVariables>;