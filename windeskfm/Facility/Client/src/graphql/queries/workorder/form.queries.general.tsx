import gql from "graphql-tag";

export const GET_FORM_TYPES = gql`
  query FormMains($where: FormMainWhere, $formTypeMainWhere2: FormTypeMainWhere, $formTypesWhere2: FormTypeWhere)
  @api(name: generalWorkspace) {
    formMains(where: $where) {
      name
      formTypeMain(where: $formTypeMainWhere2) {
        formTypes(where: $formTypesWhere2) {
          name
          id
          elements
        }
      }
    }
  }
`;

export const GET_FORMS_BY_TYPE = gql`
  query FormTypes(
    $where: FormTypeWhere
    $formsWhere2: FormWhere
    $formRevisionsWhere2: FormRevisionWhere
    $options: FormRevisionOptions
  ) @api(name: generalWorkspace) {
    formTypes(where: $where) {
      forms(where: $formsWhere2) {
        formRevisions(where: $formRevisionsWhere2, options: $options) {
          revisionNumber
          formJson
        }
        name
        id
      }
    }
  }
`;

export const GET_FORM_BY_ID = gql`
  query Forms($where: FormWhere, $options: FormRevisionOptions) @api(name: generalWorkspace) {
    forms(where: $where) {
      id
      name
      formRevisions(options: $options) {
        formJson
      }
    }
  }
`;
