import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportMainDocument = gql`
    query SupportMain($where: SupportMainWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  supportMainNodes {
    SupportMain(where: $where) {
      id
      labels
      startDate
      endDate
      canDelete
      scopeType
      canDisplay
      createdAt
      description
      isActive
      isDeleted
      key
      name
      owner
      trId
      tags
      woCategory
      updatedAt
      FacilityStructures {
        willBeAppliedToFacilityStructuresConnection(
          where: $willBeAppliedToFacilityStructuresConnectionWhere2
        ) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      Components {
        willBeAppliedToComponentsConnection(
          where: $willBeAppliedToComponentsConnectionWhere2
        ) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      Systems {
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      WorkSpaceSupportMains {
        workFlows {
          name
          labels
          id
        }
        supportMains {
          SupportType {
            name
          }
        }
        documents {
          id
          url
          labels
        }
        images {
          labels
          id
          url
        }
        name
        key
        id
        previewScheduler {
          id
          name
          planStartDate
          planEndDate
          recurrenceType
          dailyOccurrenceTime
          timeString
          CheckList {
            id
            name
          }
          subSchedule {
            id
            name
            oneTimeOccurrenceDateTime
          }
        }
      }
      prioritiy {
        name
        language
        __typename
        id
        labels
        isDeleted
        code
      }
      responsibleUser {
        key
        referenceId
        __typename
      }
      SupportType {
        createdAt
        language
        name
        key
        id
        labels
        code
      }
    }
  }
}
    `;

/**
 * __useSupportMainQuery__
 *
 * To run a query within a React component, call `useSupportMainQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportMainQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportMainQuery({
 *   variables: {
 *      where: // value for 'where'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useSupportMainQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportMainQuery, Types.SupportMainQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportMainQuery, Types.SupportMainQueryVariables>(SupportMainDocument, options);
      }
export function useSupportMainLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportMainQuery, Types.SupportMainQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportMainQuery, Types.SupportMainQueryVariables>(SupportMainDocument, options);
        }
export type SupportMainQueryHookResult = ReturnType<typeof useSupportMainQuery>;
export type SupportMainLazyQueryHookResult = ReturnType<typeof useSupportMainLazyQuery>;
export type SupportMainQueryResult = Apollo.QueryResult<Types.SupportMainQuery, Types.SupportMainQueryVariables>;