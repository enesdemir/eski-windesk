import gql from "graphql-tag";

export const GET_SUPPORT_DOCUMENT = gql`
  query SupportMains($where: SupportMainWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere)
  @api(name: generalWorkspace) {
    supportMains(where: $where) {
      name
      WorkSpaceSupportMains {
        id
        key
        documents(where: $documentsWhere2) {
          name
          id
          url
        }
        images(where: $imagesWhere2) {
          url
          id
          name
        }
      }
    }
  }
`;
