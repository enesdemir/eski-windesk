import gql from "graphql-tag";

export const CREATE_CALL_FROM_SERVER = gql`
  mutation CreateCall($createCallInput: CreateCallInput!) @api(name: workspace) {
    createCall(createCallInput: $createCallInput) {
      callCode
      description
      id
      uid
      status
      resultCode
      direction
      channel
      code
      no
      key
    }
  }
`;

export const UPDATE_CALL_FROM_SERVER = gql`
  mutation UpdateCall($updateCallInput: UpdateCallInput!) @api(name: workspace) {
    updateCall(updateCallInput: $updateCallInput) {
      callCode
      description
      id
      uid
      status
      resultCode
      direction
      channel
      code
      no
      key
    }
  }
`;
