import gql from "graphql-tag";

export const GET_COMPONENTS_BY_RefId = gql`
  query AssetServerComponents($where: AssetServerComponentWhere, $options: AssetServerComponentOptions)
  @api(name: generalAsset) {
    assetServerComponents(where: $where, options: $options) {
      hasVirtualRelationFacilityStructures {
        referenceLabel
        referenceId
        name
      }
      name
      id
      createdByContacts {
        name
      }
    }
    assetServerComponentsAggregate {
      count
    }
  }
`;
