import * as Types from '../../types/notification.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MobileNotificationTemplatesDocument = gql`
    query mobileNotificationTemplates($where: MobileNotificationTemplateMainWhere, $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere, $mobileNotificationTemplateMainConnectionWhere2: MobileNotificationTemplateMobileNotificationTemplateMainConnectionWhere, $parentOfMobileNotificationTemplateConnectionWhere2: MobileNotificationTemplateMainParentOfMobileNotificationTemplateConnectionWhere) @api(name: generalNotification) {
  mobileNotificationTemplateMains(where: $where) {
    name
    parentOfMobileNotificationTemplate(
      where: $parentOfMobileNotificationTemplateWhere2
    ) {
      name
      title
      description
      id
      key
    }
    parentOfMobileNotificationTemplateConnection(
      where: $parentOfMobileNotificationTemplateConnectionWhere2
    ) {
      totalCount
    }
  }
}
    `;

/**
 * __useMobileNotificationTemplatesQuery__
 *
 * To run a query within a React component, call `useMobileNotificationTemplatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMobileNotificationTemplatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMobileNotificationTemplatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfMobileNotificationTemplateWhere2: // value for 'parentOfMobileNotificationTemplateWhere2'
 *      mobileNotificationTemplateMainConnectionWhere2: // value for 'mobileNotificationTemplateMainConnectionWhere2'
 *      parentOfMobileNotificationTemplateConnectionWhere2: // value for 'parentOfMobileNotificationTemplateConnectionWhere2'
 *   },
 * });
 */
export function useMobileNotificationTemplatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MobileNotificationTemplatesQuery, Types.MobileNotificationTemplatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MobileNotificationTemplatesQuery, Types.MobileNotificationTemplatesQueryVariables>(MobileNotificationTemplatesDocument, options);
      }
export function useMobileNotificationTemplatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MobileNotificationTemplatesQuery, Types.MobileNotificationTemplatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MobileNotificationTemplatesQuery, Types.MobileNotificationTemplatesQueryVariables>(MobileNotificationTemplatesDocument, options);
        }
export type MobileNotificationTemplatesQueryHookResult = ReturnType<typeof useMobileNotificationTemplatesQuery>;
export type MobileNotificationTemplatesLazyQueryHookResult = ReturnType<typeof useMobileNotificationTemplatesLazyQuery>;
export type MobileNotificationTemplatesQueryResult = Apollo.QueryResult<Types.MobileNotificationTemplatesQuery, Types.MobileNotificationTemplatesQueryVariables>;