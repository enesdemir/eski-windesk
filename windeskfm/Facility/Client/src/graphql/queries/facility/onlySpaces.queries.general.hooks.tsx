import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const OnlySpacesDocument = gql`
    query OnlySpaces($where: SpaceWhere, $options: SpaceOptions, $imageOfImagesWhere2: ImageWhere, $spacesConnectionWhere2: SpaceWhere) @api(name: generalFacility) {
  spaces(where: $where, options: $options) {
    id
    name
    code
    key
    imageOfImages(where: $imageOfImagesWhere2) {
      id
      name
      url
    }
  }
  spacesConnection(where: $spacesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useOnlySpacesQuery__
 *
 * To run a query within a React component, call `useOnlySpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useOnlySpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useOnlySpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      imageOfImagesWhere2: // value for 'imageOfImagesWhere2'
 *      spacesConnectionWhere2: // value for 'spacesConnectionWhere2'
 *   },
 * });
 */
export function useOnlySpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.OnlySpacesQuery, Types.OnlySpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.OnlySpacesQuery, Types.OnlySpacesQueryVariables>(OnlySpacesDocument, options);
      }
export function useOnlySpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.OnlySpacesQuery, Types.OnlySpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.OnlySpacesQuery, Types.OnlySpacesQueryVariables>(OnlySpacesDocument, options);
        }
export type OnlySpacesQueryHookResult = ReturnType<typeof useOnlySpacesQuery>;
export type OnlySpacesLazyQueryHookResult = ReturnType<typeof useOnlySpacesLazyQuery>;
export type OnlySpacesQueryResult = Apollo.QueryResult<Types.OnlySpacesQuery, Types.OnlySpacesQueryVariables>;