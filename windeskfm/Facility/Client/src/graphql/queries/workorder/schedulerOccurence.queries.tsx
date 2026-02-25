import gql from "graphql-tag";

export const SCHEDULEROCCURENCE = gql`
  query EvaluateSchedulerOccurrenceDates($createSchedulerInput: CreateSchedulerInput) @api(name: workspace) {
    evaluateSchedulerOccurrenceDates(createSchedulerInput: $createSchedulerInput)
  }
`;
