import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Supports2Document = gql`
    query Supports2($where: SupportWhere, $supportTypeWhere2: SupportTypeWhere, $prioritiyWhere2: PriorityWhere, $responsibleUserConnectionWhere2: SupportMainResponsibleUserConnectionWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  supports(where: $where) {
    WorkSpaceSupportMain {
      previewScheduler {
        planStartDate
        planEndDate
      }
      supportMains {
        name
        labels
        description
        id
        createdbyUsers {
          id
          referenceId
        }
        responsibleUserConnection(where: $responsibleUserConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
        SupportType(where: $supportTypeWhere2) {
          language
          name
        }
        prioritiy(where: $prioritiyWhere2) {
          language
          name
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
      }
    }
  }
}
    `;

/**
 * __useSupports2Query__
 *
 * To run a query within a React component, call `useSupports2Query` and pass it any options that fit your needs.
 * When your component renders, `useSupports2Query` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupports2Query({
 *   variables: {
 *      where: // value for 'where'
 *      supportTypeWhere2: // value for 'supportTypeWhere2'
 *      prioritiyWhere2: // value for 'prioritiyWhere2'
 *      responsibleUserConnectionWhere2: // value for 'responsibleUserConnectionWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useSupports2Query(baseOptions?: Apollo.QueryHookOptions<Types.Supports2Query, Types.Supports2QueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Supports2Query, Types.Supports2QueryVariables>(Supports2Document, options);
      }
export function useSupports2LazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Supports2Query, Types.Supports2QueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Supports2Query, Types.Supports2QueryVariables>(Supports2Document, options);
        }
export type Supports2QueryHookResult = ReturnType<typeof useSupports2Query>;
export type Supports2LazyQueryHookResult = ReturnType<typeof useSupports2LazyQuery>;
export type Supports2QueryResult = Apollo.QueryResult<Types.Supports2Query, Types.Supports2QueryVariables>;