import gql from "graphql-tag";

export const GET_WAREHOUSES_GENERAL = gql`
  query StickerTemplates($where: StickerTemplateWhere) @api(name: generalFacility) {
  stickerTemplates(where: $where) {
    name
    uid
    templateSchema
    Images {
      url
      id
    }
    BackgroundImage {
      id
      url
    }
  }
}
`;
