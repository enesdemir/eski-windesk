import * as Types from '../../types/asset.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetTypesForMaterialRequestDocument = gql`
    query getTypesForMaterialRequest($options: TypeOptionProperties, $where: TypeWhereProperties) @api(name: asset) {
  types(options: $options, where: $where) {
    properties {
      name
    }
    measurementUnit {
      properties {
        name
      }
    }
    id
    labels
    materials {
      id
      properties {
        name
        count
      }
    }
  }
}
    `;

/**
 * __useGetTypesForMaterialRequestQuery__
 *
 * To run a query within a React component, call `useGetTypesForMaterialRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTypesForMaterialRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTypesForMaterialRequestQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetTypesForMaterialRequestQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetTypesForMaterialRequestQuery, Types.GetTypesForMaterialRequestQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetTypesForMaterialRequestQuery, Types.GetTypesForMaterialRequestQueryVariables>(GetTypesForMaterialRequestDocument, options);
      }
export function useGetTypesForMaterialRequestLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetTypesForMaterialRequestQuery, Types.GetTypesForMaterialRequestQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetTypesForMaterialRequestQuery, Types.GetTypesForMaterialRequestQueryVariables>(GetTypesForMaterialRequestDocument, options);
        }
export type GetTypesForMaterialRequestQueryHookResult = ReturnType<typeof useGetTypesForMaterialRequestQuery>;
export type GetTypesForMaterialRequestLazyQueryHookResult = ReturnType<typeof useGetTypesForMaterialRequestLazyQuery>;
export type GetTypesForMaterialRequestQueryResult = Apollo.QueryResult<Types.GetTypesForMaterialRequestQuery, Types.GetTypesForMaterialRequestQueryVariables>;
export const GetTypesForCustomComponentDocument = gql`
    query getTypesForCustomComponent($options: TypeOptionProperties, $where: TypeWhereProperties) @api(name: asset) {
  types(options: $options, where: $where) {
    properties {
      name
      key
    }
    id
  }
}
    `;

/**
 * __useGetTypesForCustomComponentQuery__
 *
 * To run a query within a React component, call `useGetTypesForCustomComponentQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTypesForCustomComponentQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTypesForCustomComponentQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetTypesForCustomComponentQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetTypesForCustomComponentQuery, Types.GetTypesForCustomComponentQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetTypesForCustomComponentQuery, Types.GetTypesForCustomComponentQueryVariables>(GetTypesForCustomComponentDocument, options);
      }
export function useGetTypesForCustomComponentLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetTypesForCustomComponentQuery, Types.GetTypesForCustomComponentQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetTypesForCustomComponentQuery, Types.GetTypesForCustomComponentQueryVariables>(GetTypesForCustomComponentDocument, options);
        }
export type GetTypesForCustomComponentQueryHookResult = ReturnType<typeof useGetTypesForCustomComponentQuery>;
export type GetTypesForCustomComponentLazyQueryHookResult = ReturnType<typeof useGetTypesForCustomComponentLazyQuery>;
export type GetTypesForCustomComponentQueryResult = Apollo.QueryResult<Types.GetTypesForCustomComponentQuery, Types.GetTypesForCustomComponentQueryVariables>;