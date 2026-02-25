import gql from "graphql-tag";

export const GET_ANNOUNCEMENTS = gql` 
query Announcements($where: AnnouncementWhere, $options: AnnouncementOptions, $announcementsConnectionWhere2: AnnouncementWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere) @api(name: generalAnnouncement) {
  announcements(where: $where, options: $options) {
    id
    labels
    title
    description
    startDate
    endDate
    isActive
    createdAt
    tag
    key
    updatedAt
    announcementStatus
    documents(where: $documentsWhere2) {
      id
      labels
      url
      name
    }
    images(where: $imagesWhere2) {
      id
      labels
      url
      name
    }
  }
  announcementsConnection(where: $announcementsConnectionWhere2) {
    totalCount
  }
}
`
export const GET_ANNOUNCEMENT_INTEGRATIONS = gql` 
query AnnouncementIntegrations($where: AnnouncementIntegrationWhere) @api(name: generalAnnouncement){
  announcementIntegrations(where: $where) {
    id
    labels
    key
    description
    type
  }
}
`
