import gql from "graphql-tag";

export const DeleteApplicationDocument = gql`
  mutation DeleteApplication($applicationId: ID!) @api(name: employee) {
    deleteApplication(applicationId: $applicationId)
  }
`;
