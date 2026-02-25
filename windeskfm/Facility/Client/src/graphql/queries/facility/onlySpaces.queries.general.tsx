import gql from "graphql-tag";

export const GET_ONLY_SPACES = gql`
  query OnlySpaces(
    $where: SpaceWhere
    $options: SpaceOptions
    $imageOfImagesWhere2: ImageWhere
    $spacesConnectionWhere2: SpaceWhere
  ) @api(name: generalFacility) {
    spaces(where: $where, options: $options) {
      id
      name
      code
      key
      imageOfImages(where: $imageOfImagesWhere2) {
        id
        name
        url
      }
    }
    spacesConnection(where: $spacesConnectionWhere2) {
      totalCount
    }
  }
`;
