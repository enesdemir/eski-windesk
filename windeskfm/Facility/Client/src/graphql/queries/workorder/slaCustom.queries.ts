import gql from "graphql-tag";

// export const GET_APPROVERS_BY_SLAID = gql` 
// query GetSlaApprovers($slaId: String) @api(name: workspace){
//   getSlaApprovers(slaId: $slaId) {
//     parentOfSlas {
//       name
//       slaApprover {
//         id
//         name
//       }
//     }
  
//   }
// }
// `

// export const GET_APPROVERS_BY_SLAID = gql` 
// query SubSlaApprover($subSlaId: String) @api(name: workspace){
//   getSubSlaApprovers(subSlaId: $subSlaId) {
//     parentOfSlas {
//       subSla {
//         subSlaApprover {
//           id
//           name
//         }
//       }
//     }
//   }
// }
// `

export const GET_EXPECTED_TIME_BY_TASK_ID = gql`
query GetSubSlaExpectedTimeDurationAndCountFlag(
  $taskId: String
  $stateId: String
) @api(name: workspace) {
  getSubSlaExpectedTimeDurationAndCountFlag(
    taskId: $taskId
    stateId: $stateId
  ) {
    expectedSubSlaEndTime
    isPassiveTime
    remainingRealTime
    remainingTotalTime
  }
}
`



