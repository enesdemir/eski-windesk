import gql from "graphql-tag";

export const GET_ALL_USERFORM = gql`
query UserForm($uid: ID, $userSessionsUid2: ID) @api(name: user){
  User(uid: $uid) {
    uid
    labels
    properties {
      username
      firstName
      lastName
      email
      timeZone
      language
      dateFormat
      jobTitle
      tag
      description
      emailVerified
      isActive
      isExternal
      accessType
      createdAt
      landingPage
      isUpdPasswordEnabled
      isUpdUserLocaleEnabled
      isUpdProfileEnabled
      isVerifyEmailEnabled
      isConfigureOTPEnabled
      company
      department
      imageUrl
    }
}
UserSessions(uid: $userSessionsUid2) {
    uid
    username
    userId
    ipAddress
    start
    lastAccess
  }
}
`;


