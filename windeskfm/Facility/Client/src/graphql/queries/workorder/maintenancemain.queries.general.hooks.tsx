import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenanceMainNodes2Document = gql`
    query MaintenanceMainNodes2($maintenanceMainNodesWhere2: MaintenanceMainNodeWhere, $maintenanceMainWhere2: MaintenanceMainWhere, $options: MaintenanceMainNodeOptions, $maintenanceMainAggregateWhere2: MaintenanceMainWhere, $maintenanceMainOptions2: MaintenanceMainOptions) @api(name: generalWorkspace) {
  maintenanceMainNodes(where: $maintenanceMainNodesWhere2, options: $options) {
    MaintenanceMain(
      where: $maintenanceMainWhere2
      options: $maintenanceMainOptions2
    ) {
      name
      key
      description
      id
      updatedAt
      createdAt
      endDate
      startDate
      FacilityStructures {
        willBeAppliedToFacilityStructures {
          facilityStructureOriginal
        }
      }
    }
    MaintenanceMainAggregate(where: $maintenanceMainAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useMaintenanceMainNodes2Query__
 *
 * To run a query within a React component, call `useMaintenanceMainNodes2Query` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceMainNodes2Query` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceMainNodes2Query({
 *   variables: {
 *      maintenanceMainNodesWhere2: // value for 'maintenanceMainNodesWhere2'
 *      maintenanceMainWhere2: // value for 'maintenanceMainWhere2'
 *      options: // value for 'options'
 *      maintenanceMainAggregateWhere2: // value for 'maintenanceMainAggregateWhere2'
 *      maintenanceMainOptions2: // value for 'maintenanceMainOptions2'
 *   },
 * });
 */
export function useMaintenanceMainNodes2Query(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceMainNodes2Query, Types.MaintenanceMainNodes2QueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceMainNodes2Query, Types.MaintenanceMainNodes2QueryVariables>(MaintenanceMainNodes2Document, options);
      }
export function useMaintenanceMainNodes2LazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceMainNodes2Query, Types.MaintenanceMainNodes2QueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceMainNodes2Query, Types.MaintenanceMainNodes2QueryVariables>(MaintenanceMainNodes2Document, options);
        }
export type MaintenanceMainNodes2QueryHookResult = ReturnType<typeof useMaintenanceMainNodes2Query>;
export type MaintenanceMainNodes2LazyQueryHookResult = ReturnType<typeof useMaintenanceMainNodes2LazyQuery>;
export type MaintenanceMainNodes2QueryResult = Apollo.QueryResult<Types.MaintenanceMainNodes2Query, Types.MaintenanceMainNodes2QueryVariables>;