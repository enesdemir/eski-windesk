import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AnnouncementsAndNewsDocument = gql`
    query AnnouncementsAndNews($where: AnnouncementWhere, $options: AnnouncementOptions) @api(name: generalSite) {
  announcements(where: $where, options: $options) {
    type
    Document {
      url
    }
    Site {
      uid
    }
    content
    createdAt
    link
    isDeleted
    title
    uid
  }
  announcementsConnection {
    totalCount
  }
}
    `;

/**
 * __useAnnouncementsAndNewsQuery__
 *
 * To run a query within a React component, call `useAnnouncementsAndNewsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnnouncementsAndNewsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnnouncementsAndNewsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useAnnouncementsAndNewsQuery(baseOptions?: Apollo.QueryHookOptions<Types.AnnouncementsAndNewsQuery, Types.AnnouncementsAndNewsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AnnouncementsAndNewsQuery, Types.AnnouncementsAndNewsQueryVariables>(AnnouncementsAndNewsDocument, options);
      }
export function useAnnouncementsAndNewsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AnnouncementsAndNewsQuery, Types.AnnouncementsAndNewsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AnnouncementsAndNewsQuery, Types.AnnouncementsAndNewsQueryVariables>(AnnouncementsAndNewsDocument, options);
        }
export type AnnouncementsAndNewsQueryHookResult = ReturnType<typeof useAnnouncementsAndNewsQuery>;
export type AnnouncementsAndNewsLazyQueryHookResult = ReturnType<typeof useAnnouncementsAndNewsLazyQuery>;
export type AnnouncementsAndNewsQueryResult = Apollo.QueryResult<Types.AnnouncementsAndNewsQuery, Types.AnnouncementsAndNewsQueryVariables>;