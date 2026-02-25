import gql from "graphql-tag";

export const GET_USERS_WORKSPACE = gql` 
query AuthUsers @api(name: generalWorkspace) {
  authUsers {
    name
    id
    labels
    workSpacesHasMember {
      name
      workflows {
        parentOfWorkFlows {
          id
           labels
          name
        }
      }
    }
  }
}
`;
