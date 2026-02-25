import { gql } from "graphql-tag";

export const GET_SITE_DOCUMENTS = gql`
  query Documents($documentsWhere2: DocumentWhere) @api(name: generalSite) {
    documents(where: $documentsWhere2) {
      createdAt
      description
      fileName
      isDeleted
      name
      url
      uid
      updatedAt
      type
      trId
      realm
      uploadedBy
      Site {
        workSpace {
          referenceId
        }
      }
    }
  }
`;
