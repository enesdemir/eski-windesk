import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenanceMainNodesDocument = gql`
    query MaintenanceMainNodes($where: MaintenanceTypeWhere, $maintenanceMainNodesWhere2: MaintenanceMainNodeWhere, $maintenanceMainWhere2: MaintenanceMainWhere, $statusConnectionWhere2: MaintenanceMainStatusConnectionWhere, $options: MaintenanceMainNodeOptions, $maintenanceMainAggregateWhere2: MaintenanceMainWhere, $maintenanceMainOptions2: MaintenanceMainOptions, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  maintenanceMainNodes(where: $maintenanceMainNodesWhere2, options: $options) {
    MaintenanceMain(
      where: $maintenanceMainWhere2
      options: $maintenanceMainOptions2
    ) {
      name
      key
      description
      id
      labels
      updatedAt
      createdAt
      endDate
      startDate
      tags
      Systems {
        willBeAppliedToSystem {
          name
          labels
          key
          id
          referenceId
        }
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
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
      MaintenanceType(where: $where) {
        name
        language
      }
      WorkSpaceMaintenanceMains {
        key
        id
        workFlows {
          name
        }
        previewScheduler {
          startDate
          endDate
        }
      }
      prioritiy {
        name
        language
      }
      createdbyUsers {
        key
        referenceId
      }
      StatusConnection(where: $statusConnectionWhere2) {
        edges {
          node {
            code
            name
          }
        }
      }
      responsibleUser {
        key
        referenceId
      }
    }
    MaintenanceMainAggregate(where: $maintenanceMainAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useMaintenanceMainNodesQuery__
 *
 * To run a query within a React component, call `useMaintenanceMainNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceMainNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceMainNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      maintenanceMainNodesWhere2: // value for 'maintenanceMainNodesWhere2'
 *      maintenanceMainWhere2: // value for 'maintenanceMainWhere2'
 *      statusConnectionWhere2: // value for 'statusConnectionWhere2'
 *      options: // value for 'options'
 *      maintenanceMainAggregateWhere2: // value for 'maintenanceMainAggregateWhere2'
 *      maintenanceMainOptions2: // value for 'maintenanceMainOptions2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useMaintenanceMainNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceMainNodesQuery, Types.MaintenanceMainNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceMainNodesQuery, Types.MaintenanceMainNodesQueryVariables>(MaintenanceMainNodesDocument, options);
      }
export function useMaintenanceMainNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceMainNodesQuery, Types.MaintenanceMainNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceMainNodesQuery, Types.MaintenanceMainNodesQueryVariables>(MaintenanceMainNodesDocument, options);
        }
export type MaintenanceMainNodesQueryHookResult = ReturnType<typeof useMaintenanceMainNodesQuery>;
export type MaintenanceMainNodesLazyQueryHookResult = ReturnType<typeof useMaintenanceMainNodesLazyQuery>;
export type MaintenanceMainNodesQueryResult = Apollo.QueryResult<Types.MaintenanceMainNodesQuery, Types.MaintenanceMainNodesQueryVariables>;