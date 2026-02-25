import gql from "graphql-tag";

export const GET_FOLDER_USERS_REFERENCE_IDS = gql`
  query FolderUsersReferenceIDs(
    $where: FolderWhere
    $hasMemberUsersConnectionWhere2: FolderHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    folders(where: $where) {
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        totalCount
        edges {
          node {
            name
            referenceId
          }
        }
      }
    }
  }
`;

export const GET_PROJECT_USERS_REFERENCE_IDS = gql`
  query ProjectUsersReferenceIDs(
    $where: ProjectWhere
    $hasMemberUsersConnectionWhere2: ProjectHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    projects(where: $where) {
      id
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        totalCount
        edges {
          node {
            name
            referenceId
          }
        }
      }
    }
  }
`;

export const GET_FOLDER_GROUP_USER_REFERENCE_IDS_BY_ID = gql`
  query FolderGroupUserReferenceIds(
    $where: FolderWhere
    $usingFolderAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $options: UserGroupVirtualWorkSpaceOptions
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    folders(where: $where) {
      id
      name
      usingFolderAsUserGroupUserGroups(where: $usingFolderAsUserGroupUserGroupsWhere2, options: $options) {
        id
        name
        referenceId
        hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
          edges {
            node {
              id
              name
              referenceId
            }
          }
        }
      }
    }
  }
`;

export const GET_PROJECT_GROUP_USER_REFERENCE_IDS_BY_ID = gql`
  query ProjectGroupUserReferenceIds(
    $where: ProjectWhere
    $usingProjectAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $options: UserGroupVirtualWorkSpaceOptions
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    projects(where: $where) {
      id
      name
      usingProjectAsUserGroupUserGroups(where: $usingProjectAsUserGroupUserGroupsWhere2, options: $options) {
        id
        name
        referenceId
        hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
          edges {
            node {
              id
              name
              referenceId
            }
          }
        }
      }
    }
  }
`;


