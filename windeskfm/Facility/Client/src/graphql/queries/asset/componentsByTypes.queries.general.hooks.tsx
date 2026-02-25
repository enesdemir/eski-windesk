import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const TypesComponentsDocument = gql`
    query TypesComponents($where: TypeWhere, $componentsWhere2: AssetServerComponentWhere) @api(name: generalAsset) {
  types(where: $where) {
    name
    id
    labels
    components(where: $componentsWhere2) {
      id
      name
      labels
      description
      tagNumber
      documents {
        url
        name
      }
      tag
      images {
        url
        name
      }
      locatedInFacilityStructures {
        name
      }
    }
  }
}
    `;

/**
 * __useTypesComponentsQuery__
 *
 * To run a query within a React component, call `useTypesComponentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useTypesComponentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTypesComponentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      componentsWhere2: // value for 'componentsWhere2'
 *   },
 * });
 */
export function useTypesComponentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.TypesComponentsQuery, Types.TypesComponentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TypesComponentsQuery, Types.TypesComponentsQueryVariables>(TypesComponentsDocument, options);
      }
export function useTypesComponentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TypesComponentsQuery, Types.TypesComponentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TypesComponentsQuery, Types.TypesComponentsQueryVariables>(TypesComponentsDocument, options);
        }
export type TypesComponentsQueryHookResult = ReturnType<typeof useTypesComponentsQuery>;
export type TypesComponentsLazyQueryHookResult = ReturnType<typeof useTypesComponentsLazyQuery>;
export type TypesComponentsQueryResult = Apollo.QueryResult<Types.TypesComponentsQuery, Types.TypesComponentsQueryVariables>;