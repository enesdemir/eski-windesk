import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ComponentsForStickersDocument = gql`
    query ComponentsForStickers($where: AssetServerComponentWhere) @api(name: generalAsset) {
  assetServerComponents(where: $where) {
    id
    name
    assetIdentifier
    barCode
    serialNo
  }
}
    `;

/**
 * __useComponentsForStickersQuery__
 *
 * To run a query within a React component, call `useComponentsForStickersQuery` and pass it any options that fit your needs.
 * When your component renders, `useComponentsForStickersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useComponentsForStickersQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useComponentsForStickersQuery(baseOptions?: Apollo.QueryHookOptions<Types.ComponentsForStickersQuery, Types.ComponentsForStickersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ComponentsForStickersQuery, Types.ComponentsForStickersQueryVariables>(ComponentsForStickersDocument, options);
      }
export function useComponentsForStickersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ComponentsForStickersQuery, Types.ComponentsForStickersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ComponentsForStickersQuery, Types.ComponentsForStickersQueryVariables>(ComponentsForStickersDocument, options);
        }
export type ComponentsForStickersQueryHookResult = ReturnType<typeof useComponentsForStickersQuery>;
export type ComponentsForStickersLazyQueryHookResult = ReturnType<typeof useComponentsForStickersLazyQuery>;
export type ComponentsForStickersQueryResult = Apollo.QueryResult<Types.ComponentsForStickersQuery, Types.ComponentsForStickersQueryVariables>;
export const ComponentDetailsForStickerDocument = gql`
    query ComponentDetailsForSticker($where: AssetServerComponentWhere) @api(name: generalAsset) {
  assetServerComponents(where: $where) {
    id
    name
    key
    assetIdentifier
    barCode
    serialNo
    tagNumber
    description
    installationDate
    warrantyStartDate
    warrantyDurationLabor
    warrantyDurationParts
    type
    className
    createdAt
    updatedAt
    trId
    parentId
    isActive
    isDeleted
    canDelete
    canDisplay
    externalNode
    tag
    locatedInFacilityStructures {
      name
      key
      id
      type
      class
      referenceId
      referenceLabel
      trId
      url
      urlType
      virtualPropertyField
    }
    systemsSystemOf {
      name
      key
      description
      className
      documents
      images
      externalIdentifier
      externalObject
      externalSystem
      isActive
      trId
    }
    classifiedByDurationUnits {
      name
      key
    }
    warrantyDurationUnitByDurationUnits {
      name
      key
    }
    createdByContacts {
      name
      key
      referenceId
      type
      url
      virtualPropertyField
    }
    warrantyGuarantorLaborByContacts {
      name
      key
      referenceId
      type
      url
      virtualPropertyField
    }
    warrantyGuarantorPartsByContacts {
      name
      key
      referenceId
      type
      url
      virtualPropertyField
    }
    hasVirtualRelationContacts {
      name
      key
      referenceId
      type
      url
      virtualPropertyField
    }
    images {
      url
      name
      main
      key
      description
      className
      canDelete
      canDisplay
      isActive
      isDeleted
    }
    documents {
      name
      url
      key
      className
      canDelete
      canDisplay
      isActive
      isDeleted
    }
  }
}
    `;

/**
 * __useComponentDetailsForStickerQuery__
 *
 * To run a query within a React component, call `useComponentDetailsForStickerQuery` and pass it any options that fit your needs.
 * When your component renders, `useComponentDetailsForStickerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useComponentDetailsForStickerQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useComponentDetailsForStickerQuery(baseOptions?: Apollo.QueryHookOptions<Types.ComponentDetailsForStickerQuery, Types.ComponentDetailsForStickerQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ComponentDetailsForStickerQuery, Types.ComponentDetailsForStickerQueryVariables>(ComponentDetailsForStickerDocument, options);
      }
export function useComponentDetailsForStickerLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ComponentDetailsForStickerQuery, Types.ComponentDetailsForStickerQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ComponentDetailsForStickerQuery, Types.ComponentDetailsForStickerQueryVariables>(ComponentDetailsForStickerDocument, options);
        }
export type ComponentDetailsForStickerQueryHookResult = ReturnType<typeof useComponentDetailsForStickerQuery>;
export type ComponentDetailsForStickerLazyQueryHookResult = ReturnType<typeof useComponentDetailsForStickerLazyQuery>;
export type ComponentDetailsForStickerQueryResult = Apollo.QueryResult<Types.ComponentDetailsForStickerQuery, Types.ComponentDetailsForStickerQueryVariables>;