import * as Types from '../../types/announcement.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AnnouncementsDocument = gql`
    query Announcements($where: AnnouncementWhere, $options: AnnouncementOptions, $announcementsConnectionWhere2: AnnouncementWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere) @api(name: generalAnnouncement) {
  announcements(where: $where, options: $options) {
    id
    labels
    title
    description
    startDate
    endDate
    isActive
    createdAt
    tag
    key
    updatedAt
    announcementStatus
    documents(where: $documentsWhere2) {
      id
      labels
      url
      name
    }
    images(where: $imagesWhere2) {
      id
      labels
      url
      name
    }
  }
  announcementsConnection(where: $announcementsConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useAnnouncementsQuery__
 *
 * To run a query within a React component, call `useAnnouncementsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnnouncementsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnnouncementsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      announcementsConnectionWhere2: // value for 'announcementsConnectionWhere2'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      imagesWhere2: // value for 'imagesWhere2'
 *   },
 * });
 */
export function useAnnouncementsQuery(baseOptions?: Apollo.QueryHookOptions<Types.AnnouncementsQuery, Types.AnnouncementsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AnnouncementsQuery, Types.AnnouncementsQueryVariables>(AnnouncementsDocument, options);
      }
export function useAnnouncementsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AnnouncementsQuery, Types.AnnouncementsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AnnouncementsQuery, Types.AnnouncementsQueryVariables>(AnnouncementsDocument, options);
        }
export type AnnouncementsQueryHookResult = ReturnType<typeof useAnnouncementsQuery>;
export type AnnouncementsLazyQueryHookResult = ReturnType<typeof useAnnouncementsLazyQuery>;
export type AnnouncementsQueryResult = Apollo.QueryResult<Types.AnnouncementsQuery, Types.AnnouncementsQueryVariables>;
export const AnnouncementIntegrationsDocument = gql`
    query AnnouncementIntegrations($where: AnnouncementIntegrationWhere) @api(name: generalAnnouncement) {
  announcementIntegrations(where: $where) {
    id
    labels
    key
    description
    type
  }
}
    `;

/**
 * __useAnnouncementIntegrationsQuery__
 *
 * To run a query within a React component, call `useAnnouncementIntegrationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnnouncementIntegrationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnnouncementIntegrationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnnouncementIntegrationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.AnnouncementIntegrationsQuery, Types.AnnouncementIntegrationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AnnouncementIntegrationsQuery, Types.AnnouncementIntegrationsQueryVariables>(AnnouncementIntegrationsDocument, options);
      }
export function useAnnouncementIntegrationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AnnouncementIntegrationsQuery, Types.AnnouncementIntegrationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AnnouncementIntegrationsQuery, Types.AnnouncementIntegrationsQueryVariables>(AnnouncementIntegrationsDocument, options);
        }
export type AnnouncementIntegrationsQueryHookResult = ReturnType<typeof useAnnouncementIntegrationsQuery>;
export type AnnouncementIntegrationsLazyQueryHookResult = ReturnType<typeof useAnnouncementIntegrationsLazyQuery>;
export type AnnouncementIntegrationsQueryResult = Apollo.QueryResult<Types.AnnouncementIntegrationsQuery, Types.AnnouncementIntegrationsQueryVariables>;