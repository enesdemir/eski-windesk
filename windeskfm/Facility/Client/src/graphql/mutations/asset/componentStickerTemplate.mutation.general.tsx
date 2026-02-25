import gql from "graphql-tag";

export const CREATE_COMPONENT_STICKER_TEMPLATE = gql`
mutation CreateComponentStickerTemplates($input: [StickerTemplateCreateInput!]!) @api(name: generalAsset) {
  createStickerTemplates(input: $input) {
    stickerTemplates {
      uid
      name
      templateSchema
      isDeleted
      BackgroundImage {
        uid
        url
        name
      }
      Images {
        uid
        url
        name
      }
    }
  }
}
`

export const DELETE_COMPONENT_STICKER_TEMPLATES = gql`
mutation DeleteStickerTemplates($where: StickerTemplateWhere) @api(name: generalAsset) {
  deleteStickerTemplates(where: $where) {
    __typename
  }
}
`
