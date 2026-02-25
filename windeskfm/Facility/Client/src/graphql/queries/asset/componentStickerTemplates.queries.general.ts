import gql from "graphql-tag";

export const GET_COMPONENT_STICKER_TEMPLATES = gql`
  query ComponentStickerTemplates @api(name: generalAsset) {
    stickerTemplates {
      name
      uid
      templateSchema
      isDeleted
      Images {
        uid
        url
        name
        key
      }
      BackgroundImage {
        uid
        url
        name
        key
      }
    }
  }
`;
