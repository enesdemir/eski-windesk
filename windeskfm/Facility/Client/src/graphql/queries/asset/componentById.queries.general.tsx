import gql from "graphql-tag";

export const GET_COMPONENTS_BY_ID = gql`
  query GetComponentById(
    $where: AssetServerComponentWhere
    $locatedInFacilityStructuresConnectionWhere2: AssetServerComponentLocatedInFacilityStructuresConnectionWhere
  ) @api(name: generalAsset) {
    assetServerComponents(where: $where) {
      name
      id
      tagNumber
      description
      locatedInFacilityStructuresConnection(where: $locatedInFacilityStructuresConnectionWhere2) {
        edges {
          node {
            id
            name
          }
        }
      }
    }
  }
`;
