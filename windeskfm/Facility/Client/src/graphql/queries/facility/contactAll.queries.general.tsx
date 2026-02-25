import gql from "graphql-tag";
export const GET_ALL_CONTACT = gql`
  query GetAllContacts(
    $where: ContactMainWhere
    $parentOfContactsWhere2: ContactWhere
    $options: ContactOptions
    $parentOfContactsConnectionWhere2: ContactMainParentOfContactsConnectionWhere
  ) @api(name: generalFacility) {
    contactMains(where: $where) {
      id
      parentOfContacts(where: $parentOfContactsWhere2, options: $options) {
        id
        name
        isDeleted
        company
        country
        createdBy
        email
        givenName
        familyName
        phone
        department
        description
        organizationCode
        postalBox
        postalCode
        stateRegion
        street
        tag
        town
        canDelete
        isActive
        key
      }
      parentOfContactsConnection(where: $parentOfContactsConnectionWhere2) {
        totalCount
      }
    }
  }
`;
