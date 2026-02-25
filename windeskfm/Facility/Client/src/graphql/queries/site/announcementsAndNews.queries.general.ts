import gql from "graphql-tag";

export const GET_ANNOUNCEMENTS_AND_NEWS = gql`
  query AnnouncementsAndNews($where: AnnouncementWhere, $options: AnnouncementOptions) @api(name: generalSite) {
    announcements(where: $where, options: $options) {
      type
      Document {
        url
      }
      Site {
        uid
      }
      content
      createdAt
      link
      isDeleted
      title
      uid
    }
    announcementsConnection {
      totalCount
    }
  }
`;
