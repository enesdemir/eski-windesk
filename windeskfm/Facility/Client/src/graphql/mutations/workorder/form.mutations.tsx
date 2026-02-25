import gql from "graphql-tag";

export const CREATE_FORM = gql`
  mutation CreateForm($createFormInput: CreateFormInput!) @api(name: workspace) {
    createForm(createFormInput: $createFormInput) {
      id
    }
  }
`;

export const UPDATE_FORM = gql`
  mutation UpdateForm($updateFormInput: UpdateFormInput!) @api(name: workspace) {
    updateForm(updateFormInput: $updateFormInput) {
      id
    }
  }
`;
