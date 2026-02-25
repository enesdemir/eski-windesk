import gql from "graphql-tag";

export const GET_COMPONENTS_BY_TYPES = gql`
  query TypesComponents($where: TypeWhere, $componentsWhere2: AssetServerComponentWhere) @api(name: generalAsset) {
    types(where: $where) {
      name
      id
      labels
      components(where: $componentsWhere2) {
        id
        name
        labels
        description
        tagNumber
        documents {
          url
          name
        }
        tag
        images {
          url
          name
        }
        locatedInFacilityStructures {
          name
        }
      }
    }
  }
`;
