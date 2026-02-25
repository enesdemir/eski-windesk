import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const VirtualSpacesDocument = gql`
    query VirtualSpaces($where: VirtualSpaceWhere, $virtualSpacesConnectionWhere2: VirtualSpaceWhere, $options: VirtualSpaceOptions) @api(name: generalSite) {
  virtualSpaces(where: $where, options: $options) {
    name
    code
    category
    architecturalName
    architecturalCode
    description
    key
    uid
    referenceId
    Site {
      workSpace {
        referenceId
      }
    }
  }
  virtualSpacesConnection(where: $virtualSpacesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useVirtualSpacesQuery__
 *
 * To run a query within a React component, call `useVirtualSpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useVirtualSpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useVirtualSpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      virtualSpacesConnectionWhere2: // value for 'virtualSpacesConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useVirtualSpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.VirtualSpacesQuery, Types.VirtualSpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.VirtualSpacesQuery, Types.VirtualSpacesQueryVariables>(VirtualSpacesDocument, options);
      }
export function useVirtualSpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.VirtualSpacesQuery, Types.VirtualSpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.VirtualSpacesQuery, Types.VirtualSpacesQueryVariables>(VirtualSpacesDocument, options);
        }
export type VirtualSpacesQueryHookResult = ReturnType<typeof useVirtualSpacesQuery>;
export type VirtualSpacesLazyQueryHookResult = ReturnType<typeof useVirtualSpacesLazyQuery>;
export type VirtualSpacesQueryResult = Apollo.QueryResult<Types.VirtualSpacesQuery, Types.VirtualSpacesQueryVariables>;