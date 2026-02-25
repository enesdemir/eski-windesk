import gql from "graphql-tag";

export const CreateAnnouncementAndNews = gql`
  mutation CreateAnnouncement($input: CreateAnnouncementInput) @api(name: site) {
    createAnnouncement(input: $input) {
      success
      message
      data {
        type
        title
        content
        link
      }
    }
  }
`;
