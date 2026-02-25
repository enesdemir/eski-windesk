import gql from "graphql-tag";

export const SET_USER_DEFAULT_LOCATION = gql`
  mutation SetUserDefaultLocation($setDefaultLocationInput: SetDefaultLocationInput!) @api(name: workspace) {
    setDefaultLocation(setDefaultLocationInput: $setDefaultLocationInput)
  }
`;
