import gql from "graphql-tag";

export const COPY_CHECKLIST = gql`
  mutation Copy_Checklist($copyChecklistInput: CopyChecklistInput) @api(name: workspace) {
    copyChecklist(copyChecklistInput: $copyChecklistInput) {
      createdAt
    }
  }
`;
