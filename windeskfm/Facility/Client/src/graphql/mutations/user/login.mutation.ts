import gql from "graphql-tag";

export const LOGIN = gql`
mutation Login($loginInput: LoginInput) @api(name:user) {
  Login(loginInput: $loginInput) {
    access_token
    expires_in
    refresh_expires_in
    refresh_token
    token_type
    not_before_policy
    session_state
    scope
  }
}
`;
