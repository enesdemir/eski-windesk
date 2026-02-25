import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Brdg_Facility_StructureDocument = gql`
    query Brdg_Facility_Structure($where: brdg_Facility_Structure_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  brdg_Facility_Structure(where: $where, limit: $limit, offset: $offset) {
    Space_Code
    Space_Name
    Space_ArchitecturalCode
    Space_ArchitecturalName
    Building_Name
    Block_Name
    Floor_Name
    Net_Area
    Space_Priority
    Space_OmniClass13
    Space_Status
    Space_Description
    Space_PhoneNumbers
  }
  brdg_Facility_Structure_aggregate {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useBrdg_Facility_StructureQuery__
 *
 * To run a query within a React component, call `useBrdg_Facility_StructureQuery` and pass it any options that fit your needs.
 * When your component renders, `useBrdg_Facility_StructureQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBrdg_Facility_StructureQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useBrdg_Facility_StructureQuery(baseOptions?: Apollo.QueryHookOptions<Types.Brdg_Facility_StructureQuery, Types.Brdg_Facility_StructureQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Brdg_Facility_StructureQuery, Types.Brdg_Facility_StructureQueryVariables>(Brdg_Facility_StructureDocument, options);
      }
export function useBrdg_Facility_StructureLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Brdg_Facility_StructureQuery, Types.Brdg_Facility_StructureQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Brdg_Facility_StructureQuery, Types.Brdg_Facility_StructureQueryVariables>(Brdg_Facility_StructureDocument, options);
        }
export type Brdg_Facility_StructureQueryHookResult = ReturnType<typeof useBrdg_Facility_StructureQuery>;
export type Brdg_Facility_StructureLazyQueryHookResult = ReturnType<typeof useBrdg_Facility_StructureLazyQuery>;
export type Brdg_Facility_StructureQueryResult = Apollo.QueryResult<Types.Brdg_Facility_StructureQuery, Types.Brdg_Facility_StructureQueryVariables>;