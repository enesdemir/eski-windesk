import gql from "graphql-tag";

export const CREATE_MAINTENANCE_SCHEDULER = gql`
  mutation CreateScheduler($createSchedulerInput: CreateSchedulerInput!) @api(name: workspace) {
    createScheduler(createSchedulerInput: $createSchedulerInput) {
      properties {
        name
      }
      id
      labels
    }
  }
`;
