import gql from "graphql-tag";

//filter of this query is wrong, pages that use this query (Admin Panel Users Tab) should be changed with the  query that has correct filter (WorkSpacesUsersWithFilter)
export const GET_WORKSPACE_USERS = gql`
  query WorkSpacesUsersQuery(
    $where: WorkSpaceWhere
    $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      name
      owner
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        totalCount
        edges {
          node {
            id
            name
            referenceId
            userOriginal
          }
        }
      }
    }
  }
`;

export const GET_WORKSPACE_USERS_QUERY = gql`
  query WorkSpacesUsersWithFilter(
    $where: WorkSpaceWhere
    $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        totalCount
        edges {
          node {
            name
            referenceId
            userOriginal
          }
        }
        edges {
          isDeleted
        }
      }
    }
  }
`;

export const GET_WORKSPACE_USERS_QUERYWITH_PAGINATION = gql`
  query WorkSpacesUsersWithPaginationAndFilter(
    $where: WorkSpaceWhere
    $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere
    $first: Int
    $after: String
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2, first: $first, after: $after) {
        totalCount
        edges {
          node {
            name
            referenceId
            userOriginal
          }
          cursor
          isDeleted
        }
      }
    }
  }
`;

export const GET_WORKSPACE_USERS_REFERENCE_IDS = gql`
  query WorkSpacesUsersReferenceIDs(
    $where: WorkSpaceWhere
    $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        totalCount
        edges {
          node {
            name
            referenceId
          }
        }
        edges {
          isDeleted
        }
      }
    }
  }
`;
