import gql from "graphql-tag";

export const GET_WORKSPACE_GROUPS_BY_ID = gql`
  query WorkSpaceGroups(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $options: UserGroupVirtualWorkSpaceOptions
    $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      name
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2, options: $options) {
        id
        name
        referenceId
        isDefault
        email
        
      }
      usingWorkspaceAsUserGroupUserGroupsAggregate(where: $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_WORKSPACE_GROUPS_BY_ID_WITH_RELATION_CONDITION = gql`
query WorkSpacesGroupsWithRelations($where: WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionWhere, 
    $issueRequestTypeConnectionWhere2: UserGroupVirtualWorkSpaceIssueRequestTypeConnectionWhere, 
    $workSpacesWhere2: WorkSpaceWhere,
    $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere,
    $first: Int,
    $after: String,
    $sort: [WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionSort!])
    @api(name: generalWorkspace) {
  workSpaces(where: $workSpacesWhere2) {
    id
    name
    usingWorkspaceAsUserGroupUserGroupsConnection(where: $where, first: $first, after: $after, sort: $sort) {
      edges {
        node {
            id
            name
            referenceId
            isDefault
            email
          issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
            edges {
              node {
                code
                id
                name
                language
                
              }
            }
          }
        }
      }
    }
    usingWorkspaceAsUserGroupUserGroupsAggregate(where: $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2) {
      count
    }
  }
}
`;

export const GET_PROJECT_GROUPS_BY_ID = gql`
  query ProjectGroups(
    $options: UserGroupVirtualWorkSpaceOptions
    $where: ProjectWhere
    $usingProjectAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $usingProjectAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere
  ) @api(name: generalWorkspace) {
    projects(where: $where) {
      id
      name
      usingProjectAsUserGroupUserGroups(options: $options, where: $usingProjectAsUserGroupUserGroupsWhere2) {
        id
        name
        referenceId
      }
      usingProjectAsUserGroupUserGroupsAggregate(where: $usingProjectAsUserGroupUserGroupsAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_FOLDER_GROUPS_BY_ID = gql`
  query FolderGroups(
    $usingFolderAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere
    $options: UserGroupVirtualWorkSpaceOptions
    $where: FolderWhere
    $usingFolderAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
  ) @api(name: generalWorkspace) {
    folders(where: $where) {
      id
      name
      usingFolderAsUserGroupUserGroups(options: $options, where: $usingFolderAsUserGroupUserGroupsWhere2) {
        id
        name
        referenceId
      }
      usingFolderAsUserGroupUserGroupsAggregate(where: $usingFolderAsUserGroupUserGroupsAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_WORKSPACE_GROUP_USER_REFERENCE_IDS_BY_ID = gql`
  query WorkSpaceGropUserReferenceIds(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $options: UserGroupVirtualWorkSpaceOptions
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      name
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2, options: $options) {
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

export const GET_WORKSPACE_GROUPS = gql`
  query WorkSpacesGroupsQuery(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      name
      owner
      id
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2) {
        referenceId
        id
      }
    }
  }
`;

export const GET_WORKSPACE_GROUP_USERS = gql`
  query WorkSpacesGroupUsers(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      id
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2) {
        id
        hasMemberUsers {
          id
          referenceId
        }
        referenceId
      }
    }
  }
`;

export const GET_WORKSPACE_GROUP_USERS_WITH__FILTER = gql`
  query WorkSpacesGroupUsersWithFilter(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2) {
        id
        referenceId
        hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
          edges {
            node {
              name
              userOriginal
            }
          }
          totalCount
        }
      }
    }
  }
`;

export const GET_GROUPS_RELATED_USER = gql`
  query GroupsRelatedUser(
    $where: UserMainWhere
    $userGroupsHasMemberConnectionWhere2: UserVirtualWorkSpaceForQueryUserGroupsHasMemberConnectionWhere
    $parentOfUsersWhere2: UserVirtualWorkSpaceForQueryWhere
  ) @api(name: generalWorkspace) {
    userMains(where: $where) {
      id
      name
      parentOfUsers(where: $parentOfUsersWhere2) {
        id
        name
        userGroupsHasMemberConnection(where: $userGroupsHasMemberConnectionWhere2) {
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

export const GET_USERS_RELATED_GROUPS = gql`
  query UsersRelatedGroups(
    $where: UserGroupVirtualWorkSpaceWhere
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    userGroupVirtualWorkSpaces(where: $where) {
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
`;

export const GET_WS_USER_GROUPS = gql`
  query WSUserGroups(
    $where: WorkSpaceWhere
    $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere
    $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere
    $usingWorkspaceAsUserGroupUserGroupsConnectionWhere2: WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionWhere
    $options: UserGroupVirtualWorkSpaceOptions
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      name
      usingWorkspaceAsUserGroupUserGroups(where: $usingWorkspaceAsUserGroupUserGroupsWhere2, options: $options) {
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
      usingWorkspaceAsUserGroupUserGroupsConnection(where: $usingWorkspaceAsUserGroupUserGroupsConnectionWhere2) {
        totalCount
      }
    }
  }
`;

export const GET_USERS_INFO_RELATED_GROUPS = gql`
  query UsersRelatedGroupsInfo(
    $where: UserGroupVirtualWorkSpaceWhere
    $hasGroupAdminUsersConnectionWhere: UserGroupVirtualWorkSpaceHasGroupAdminUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    userGroupVirtualWorkSpaces(where: $where) {
      id
      name
      referenceId
      hasGroupAdminUsersConnection(where: $hasGroupAdminUsersConnectionWhere) {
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
`;
