import gql from "graphql-tag";

export const GET_USERGROUPS_TOTAL_COUNT = gql`
  query ParentOfApplicationGroups @api(name: generalUser) {
    groups {
      parentOfApplicationGroups {
        parentOfApplicationGroupsAggregate {
          count
        }
      }
    }
  }
`;


export const GET_USER_WORKSPACE_REQUEST_TYPES = gql`
query GetUserWorkSpaceRequestTypes($where: UsersWhere, 
$parentOfUsersConnectionWhere2: UsersParentOfUsersConnectionWhere,
 $workSpaceId: String, $referenceId: String)
   @api(name: generalUser)
  {
  users(where: $where) {
    realm
    parentOfUsersConnection(where: $parentOfUsersConnectionWhere2) {
      edges {
        node {
          username
          referenceId
          requestTypeCodesByWorkSpace(workSpaceId: $workSpaceId, referenceId: $referenceId)
        }
      }
    }
  }
}
`;



