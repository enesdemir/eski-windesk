import gql from "graphql-tag";

export const CREATE_ANNOUNCEMENT = gql`
mutation CreateAnnouncement($createAnnouncementInput: CreateAnnouncementInput!)  @api(name: announcement){
  createAnnouncement(createAnnouncementInput: $createAnnouncementInput) {
    id
    labels
    title
    description
    startDate
    endDate
    key
    announcementStatus
  }
}
`;

export const UPDATE_ANNOUNCEMENT = gql`
mutation UpdateAnnouncement($updateAnnouncementInput: UpdateAnnouncementInput!) @api(name: announcement){
  updateAnnouncement(updateAnnouncementInput: $updateAnnouncementInput) {
    id
    labels
    title
    description
    startDate
    endDate
    key
    announcementStatus
  }
}
`;

export const ADD_INTEGRATIN_TO_ANNOUNCEMENT = gql`
mutation AddIntegrationToAnnouncement($addIntegrationToAnnouncementInput: AddIntegrationToAnnouncementInput!) @api(name: announcement){
  addIntegrationToAnnouncement(addIntegrationToAnnouncementInput: $addIntegrationToAnnouncementInput) {
    id
    key
    labels
    announcementStatus
  }
}
`;
