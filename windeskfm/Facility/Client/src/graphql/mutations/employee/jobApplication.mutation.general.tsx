import gql from "graphql-tag";

export const CREATE_JOB_APPLICATION = gql`
  mutation CreateApplicant($input: [ApplicantCreateInput!]!) @api(name: generalEmployee) @api(name: generalEmployee) {
    createApplicants(input: $input) {
      applicants {
        applications {
          status
          uid
        }
      }
    }
  }
`;

export const UPDATE_JOB_APPLICATION = gql`
  mutation UpdateApplications($where: ApplicationWhere, $update: ApplicationUpdateInput) @api(name: generalEmployee) {
    updateApplications(where: $where, update: $update) {
      applications {
        uid
        status
      }
    }
  }
`;
