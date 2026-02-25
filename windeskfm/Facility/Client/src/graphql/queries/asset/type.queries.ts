import gql from "graphql-tag";

export const GET_TYPES_FOR_MATERIAL_REQUEST = gql`
  query getTypesForMaterialRequest($options: TypeOptionProperties, $where: TypeWhereProperties) @api(name: asset) {
    types(options: $options, where: $where) {
      properties {
        name
      }
      measurementUnit {
        properties {
          name
        }
      }
      id
      materials {
        id
        properties {
          name
          count
        }
      }
    }
  }
`;
export const GET_TYPES_FOR_CUSTOM_COMPONENT = gql`
  query getTypesForCustomComponent($options: TypeOptionProperties, $where: TypeWhereProperties) @api(name: asset) {
    types(options: $options, where: $where) {
      properties {
        name
        key
      }
      id
    }
  }
`;
