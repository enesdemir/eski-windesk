import gql from "graphql-tag";

export const GET_SUPPORT_TYPES = gql`
  query SupportTypes($where: SupportTypeWhere, $supportWoCategoriesWhere2: SupportWoCategoryWhere)
  @api(name: generalWorkspace) {
    supportTypes(where: $where) {
      createdAt
      name
      key
      id
      labels
      code
    }
  }
`;
