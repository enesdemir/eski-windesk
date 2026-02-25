import gql from "graphql-tag";

export const GET_COMPONENT_BY_CONTACT = gql`
  query AssetServerComponentsByContact($where: AssetServerComponentWhere, $options: AssetServerComponentOptions)
  @api(name: generalAsset) {
    assetServerComponents(where: $where, options: $options) {
      labels
      name
      id
      createdByContacts {
        name
        referenceId
        referenceLabel
        url
      }
    }
    assetServerComponentsAggregate {
      count
    }
  }
`;
