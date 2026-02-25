import gql from "graphql-tag";

export const CREATE_FACILITY_STICKER_TEMPLATE = gql`
mutation CreateStickerTemplates($input: [StickerTemplateCreateInput!]!) @api(name: generalFacility) {
  createStickerTemplates(input: $input) {
    stickerTemplates {
      uid
      name
    }
  }
}
`

export const DELETE_FACILITY_STICKER_TEMPLATES = gql`
mutation DeleteStickerTemplates($where: StickerTemplateWhere) @api(name: generalFacility) {
  deleteStickerTemplates(where: $where) {
    nodesDeleted
    relationshipsDeleted
  }
}
`