import gql from "graphql-tag";

export const GET_SPACE_BY_WS_ID = gql`
  query VirtualSpaces(
    $where: VirtualSpaceWhere
    $virtualSpacesConnectionWhere2: VirtualSpaceWhere
    $options: VirtualSpaceOptions
  ) @api(name: generalSite) {
    virtualSpaces(where: $where, options: $options) {
      name
      code
      category
      architecturalName
      architecturalCode
      description
      key
      uid
      referenceId
      Site {
        workSpace {
          referenceId
        }
      }
    }
    virtualSpacesConnection(where: $virtualSpacesConnectionWhere2) {
      totalCount
    }
  }
`;
