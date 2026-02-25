import * as Types from '../../types/warehouse.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AlarmSettingsDocument = gql`
    query AlarmSettings($where: AlarmSettingWhere) @api(name: generalWarehouse) {
  alarmSettings(where: $where) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    emailFlag
    smsFlag
    notificationFlag
    thresholdType
    emailUserUids
    smsUserUids
    notificationUserUids
    StockThreshold {
      uid
    }
  }
}
    `;

/**
 * __useAlarmSettingsQuery__
 *
 * To run a query within a React component, call `useAlarmSettingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAlarmSettingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAlarmSettingsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAlarmSettingsQuery(baseOptions?: Apollo.QueryHookOptions<Types.AlarmSettingsQuery, Types.AlarmSettingsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AlarmSettingsQuery, Types.AlarmSettingsQueryVariables>(AlarmSettingsDocument, options);
      }
export function useAlarmSettingsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AlarmSettingsQuery, Types.AlarmSettingsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AlarmSettingsQuery, Types.AlarmSettingsQueryVariables>(AlarmSettingsDocument, options);
        }
export type AlarmSettingsQueryHookResult = ReturnType<typeof useAlarmSettingsQuery>;
export type AlarmSettingsLazyQueryHookResult = ReturnType<typeof useAlarmSettingsLazyQuery>;
export type AlarmSettingsQueryResult = Apollo.QueryResult<Types.AlarmSettingsQuery, Types.AlarmSettingsQueryVariables>;