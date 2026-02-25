import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AssetSparesDocument = gql`
    query AssetSpares($where: AssetSpareWhere, $documentsWhere2: AssetServerDocumentWhere, $imagesWhere2: AssetServerImageWhere, $classifiedBySpareTypesWhere2: SpareTypeWhere, $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere, $options: AssetSpareOptions, $assetSparesConnectionWhere2: AssetSpareWhere) @api(name: generalAsset) {
  assetSpares(where: $where, options: $options) {
    name
    id
    key
    labels
    setNumber
    partNumber
    description
    createdAt
    tag
    tagNumber
    images(where: $imagesWhere2) {
      url
      main
      id
      name
      isDeleted
    }
    documents(where: $documentsWhere2) {
      url
      id
      name
      isDeleted
    }
    classifiedBySpareTypes(where: $classifiedBySpareTypesWhere2) {
      code
      name
    }
    assetType {
      name
      measurementUnitByMeasurementUnits(
        where: $measurementUnitByMeasurementUnitsWhere2
      ) {
        name
        language
      }
    }
    count
  }
  assetSparesConnection(where: $assetSparesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useAssetSparesQuery__
 *
 * To run a query within a React component, call `useAssetSparesQuery` and pass it any options that fit your needs.
 * When your component renders, `useAssetSparesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAssetSparesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      imagesWhere2: // value for 'imagesWhere2'
 *      classifiedBySpareTypesWhere2: // value for 'classifiedBySpareTypesWhere2'
 *      measurementUnitByMeasurementUnitsWhere2: // value for 'measurementUnitByMeasurementUnitsWhere2'
 *      options: // value for 'options'
 *      assetSparesConnectionWhere2: // value for 'assetSparesConnectionWhere2'
 *   },
 * });
 */
export function useAssetSparesQuery(baseOptions?: Apollo.QueryHookOptions<Types.AssetSparesQuery, Types.AssetSparesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AssetSparesQuery, Types.AssetSparesQueryVariables>(AssetSparesDocument, options);
      }
export function useAssetSparesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AssetSparesQuery, Types.AssetSparesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AssetSparesQuery, Types.AssetSparesQueryVariables>(AssetSparesDocument, options);
        }
export type AssetSparesQueryHookResult = ReturnType<typeof useAssetSparesQuery>;
export type AssetSparesLazyQueryHookResult = ReturnType<typeof useAssetSparesLazyQuery>;
export type AssetSparesQueryResult = Apollo.QueryResult<Types.AssetSparesQuery, Types.AssetSparesQueryVariables>;
export const SparesDocument = gql`
    query Spares($where: AssetSpareWhere, $imagesConnectionWhere2: AssetSpareImagesConnectionWhere, $documentsConnectionWhere2: AssetSpareDocumentsConnectionWhere, $classifiedBySpareTypesConnectionWhere2: AssetSpareClassifiedBySpareTypesConnectionWhere, $assetTypeConnectionWhere2: AssetSpareAssetTypeConnectionWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere, $assetSparesConnectionWhere2: AssetSpareWhere) @api(name: generalAsset) {
  assetSpares(where: $where) {
    name
    id
    key
    labels
    setNumber
    partNumber
    description
    createdAt
    tag
    tagNumber
    imagesConnection(where: $imagesConnectionWhere2) {
      edges {
        node {
          url
          main
          id
          name
          isDeleted
        }
      }
    }
    documentsConnection(where: $documentsConnectionWhere2) {
      edges {
        node {
          url
          id
          name
          isDeleted
        }
      }
    }
    classifiedBySpareTypesConnection(where: $classifiedBySpareTypesConnectionWhere2) {
      edges {
        node {
          name
          code
        }
      }
    }
    assetTypeConnection(where: $assetTypeConnectionWhere2) {
      edges {
        node {
          name
          measurementUnitByMeasurementUnitsConnection(
            where: $measurementUnitByMeasurementUnitsConnectionWhere2
          ) {
            edges {
              node {
                name
                language
              }
            }
          }
        }
      }
    }
    count
  }
  assetSparesConnection(where: $assetSparesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useSparesQuery__
 *
 * To run a query within a React component, call `useSparesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSparesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSparesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      imagesConnectionWhere2: // value for 'imagesConnectionWhere2'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *      classifiedBySpareTypesConnectionWhere2: // value for 'classifiedBySpareTypesConnectionWhere2'
 *      assetTypeConnectionWhere2: // value for 'assetTypeConnectionWhere2'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *      assetSparesConnectionWhere2: // value for 'assetSparesConnectionWhere2'
 *   },
 * });
 */
export function useSparesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SparesQuery, Types.SparesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SparesQuery, Types.SparesQueryVariables>(SparesDocument, options);
      }
export function useSparesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SparesQuery, Types.SparesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SparesQuery, Types.SparesQueryVariables>(SparesDocument, options);
        }
export type SparesQueryHookResult = ReturnType<typeof useSparesQuery>;
export type SparesLazyQueryHookResult = ReturnType<typeof useSparesLazyQuery>;
export type SparesQueryResult = Apollo.QueryResult<Types.SparesQuery, Types.SparesQueryVariables>;