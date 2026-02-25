import gql from "graphql-tag";

export const UPDATE_ANNOUNCEMENTS_NEWS = gql`
  mutation UpdateAnnouncements($where: AnnouncementWhere, $update: AnnouncementUpdateInput) @api(name: generalSite) {
    updateAnnouncements(where: $where, update: $update) {
      announcements {
        uid
        isDeleted
        createdAt
        updatedAt
        trId
        realm
        type
        title
        content
        link
        Document {
          name
          url
        }
        Site {
          uid
        }
      }
    }
  }
`;
