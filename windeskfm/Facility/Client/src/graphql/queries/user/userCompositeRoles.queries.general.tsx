import gql from "graphql-tag";

export const GET_COMPOSITE_ROLES = gql`
  query CompositeRolesNodes($where: CompositeRolesNodeWhere, $childrenOfCompositeNodeWhere2: CompositeRoleWhere) @api(name: generalUser)  {
    compositeRolesNodes(where: $where) {
      name
      realm
      childrenOfCompositeNode(where: $childrenOfCompositeNodeWhere2) {
        name
        displayName
        description
        isDeleted
        realm
        referenceId
        subs
      }
    }
  }
`;
