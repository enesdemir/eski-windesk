import * as Types from '../../types/notification.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const NotificationNodesDocument = gql`
    query NotificationNodes($where: NotificationUserTypeMainWhere, $parentOfNotificationUserTypeWhere2: NotificationUserTypeWhere, $notificationActionMainsWhere2: NotificationActionMainWhere, $parentOfNotificationActionWhere2: NotificationActionWhere, $emailTemplateMainsWhere2: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere, $mobileNotificationTemplateMainsWhere2: MobileNotificationTemplateMainWhere, $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere) @api(name: generalNotification) {
  notificationUserTypeMains(where: $where) {
    parentOfNotificationUserType(where: $parentOfNotificationUserTypeWhere2) {
      name
      code
    }
  }
  notificationActionMains(where: $notificationActionMainsWhere2) {
    parentOfNotificationAction(where: $parentOfNotificationActionWhere2) {
      code
      name
    }
  }
  emailTemplateMains(where: $emailTemplateMainsWhere2) {
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      key
      name
    }
  }
  mobileNotificationTemplateMains(where: $mobileNotificationTemplateMainsWhere2) {
    parentOfMobileNotificationTemplate(
      where: $parentOfMobileNotificationTemplateWhere2
    ) {
      key
      name
    }
  }
}
    `;

/**
 * __useNotificationNodesQuery__
 *
 * To run a query within a React component, call `useNotificationNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useNotificationNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useNotificationNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfNotificationUserTypeWhere2: // value for 'parentOfNotificationUserTypeWhere2'
 *      notificationActionMainsWhere2: // value for 'notificationActionMainsWhere2'
 *      parentOfNotificationActionWhere2: // value for 'parentOfNotificationActionWhere2'
 *      emailTemplateMainsWhere2: // value for 'emailTemplateMainsWhere2'
 *      parentOfEmailTemplateWhere2: // value for 'parentOfEmailTemplateWhere2'
 *      mobileNotificationTemplateMainsWhere2: // value for 'mobileNotificationTemplateMainsWhere2'
 *      parentOfMobileNotificationTemplateWhere2: // value for 'parentOfMobileNotificationTemplateWhere2'
 *   },
 * });
 */
export function useNotificationNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.NotificationNodesQuery, Types.NotificationNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.NotificationNodesQuery, Types.NotificationNodesQueryVariables>(NotificationNodesDocument, options);
      }
export function useNotificationNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.NotificationNodesQuery, Types.NotificationNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.NotificationNodesQuery, Types.NotificationNodesQueryVariables>(NotificationNodesDocument, options);
        }
export type NotificationNodesQueryHookResult = ReturnType<typeof useNotificationNodesQuery>;
export type NotificationNodesLazyQueryHookResult = ReturnType<typeof useNotificationNodesLazyQuery>;
export type NotificationNodesQueryResult = Apollo.QueryResult<Types.NotificationNodesQuery, Types.NotificationNodesQueryVariables>;
export const NotificationAllNodesDocument = gql`
    query NotificationAllNodes($where: NotificationUserTypeMainWhere, $parentOfNotificationUserTypeWhere2: NotificationUserTypeWhere, $notificationActionMainsWhere2: NotificationActionMainWhere, $parentOfNotificationActionWhere2: NotificationActionWhere, $emailTemplateMainsWhere2: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere, $mobileNotificationTemplateMainsWhere2: MobileNotificationTemplateMainWhere, $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere) @api(name: generalNotification) {
  notificationUserTypeMains(where: $where) {
    parentOfNotificationUserType(where: $parentOfNotificationUserTypeWhere2) {
      name
      code
    }
  }
  notificationActionMains(where: $notificationActionMainsWhere2) {
    parentOfNotificationAction(where: $parentOfNotificationActionWhere2) {
      code
      name
    }
  }
  emailTemplateMains(where: $emailTemplateMainsWhere2) {
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      key
      name
    }
  }
  mobileNotificationTemplateMains(where: $mobileNotificationTemplateMainsWhere2) {
    parentOfMobileNotificationTemplate(
      where: $parentOfMobileNotificationTemplateWhere2
    ) {
      key
      name
    }
  }
}
    `;

/**
 * __useNotificationAllNodesQuery__
 *
 * To run a query within a React component, call `useNotificationAllNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useNotificationAllNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useNotificationAllNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfNotificationUserTypeWhere2: // value for 'parentOfNotificationUserTypeWhere2'
 *      notificationActionMainsWhere2: // value for 'notificationActionMainsWhere2'
 *      parentOfNotificationActionWhere2: // value for 'parentOfNotificationActionWhere2'
 *      emailTemplateMainsWhere2: // value for 'emailTemplateMainsWhere2'
 *      parentOfEmailTemplateWhere2: // value for 'parentOfEmailTemplateWhere2'
 *      mobileNotificationTemplateMainsWhere2: // value for 'mobileNotificationTemplateMainsWhere2'
 *      parentOfMobileNotificationTemplateWhere2: // value for 'parentOfMobileNotificationTemplateWhere2'
 *   },
 * });
 */
export function useNotificationAllNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.NotificationAllNodesQuery, Types.NotificationAllNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.NotificationAllNodesQuery, Types.NotificationAllNodesQueryVariables>(NotificationAllNodesDocument, options);
      }
export function useNotificationAllNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.NotificationAllNodesQuery, Types.NotificationAllNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.NotificationAllNodesQuery, Types.NotificationAllNodesQueryVariables>(NotificationAllNodesDocument, options);
        }
export type NotificationAllNodesQueryHookResult = ReturnType<typeof useNotificationAllNodesQuery>;
export type NotificationAllNodesLazyQueryHookResult = ReturnType<typeof useNotificationAllNodesLazyQuery>;
export type NotificationAllNodesQueryResult = Apollo.QueryResult<Types.NotificationAllNodesQuery, Types.NotificationAllNodesQueryVariables>;