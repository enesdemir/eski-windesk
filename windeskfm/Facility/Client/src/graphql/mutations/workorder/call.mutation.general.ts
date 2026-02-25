// import gql from "graphql-tag";

// export const CREATE_CALL = gql`
//   mutation CreateCalls($input: [CallCreateInput!]!) @api(name: generalWorkspace) {
//     createCalls(input: $input) {
//       calls {
//         id
//         appointmentDate
//         component
//         connectionNumber
//         description
//         patientFullName
//         patientProtocolNumber
//         requestedUser {
//           referenceId
//         }
//         requestType
//         spaceFrom
//         spaceTo
//         viewingDate
//         viewingPlaningDate
//         uid
//         createdAt
//         isActive
//         isCanceled
//         isDeleted
//         createdBy {
//           referenceId
//         }
//       }
//     }
//   }
// `;

// export const UPDATE_CALL = gql`
//   mutation UpdateCalls($where: CallWhere, $connect: CallConnectInput) @api(name: generalWorkspace) {
//   updateCalls(where: $where, connect: $connect) {
//     calls {
//       id
//       key
//     }
//   }
// }
// `;

// export const DELETE_MAINTENANCE_PLAN_AND_RELATIONS = gql`
//   mutation RollbackMaintenancePlanCreation($workSpaceMaintenanceMainId: Int) @api(name: workspace) {
//     rollbackMaintenancePlanCreation(WorkSpaceMaintenanceMainId: $workSpaceMaintenanceMainId) {
//       message
//       status
//     }
//   }
// `;

// export const CANCEL_MAINTENANCE_PLAN = gql`
//   mutation CancelMaintenancePlans($maintenanceMainIds: [Int]) @api(name: workspace) {
//     cancelMaintenancePlans(MaintenanceMainIds: $maintenanceMainIds) {
//       status
//       message
//     }
//   }
// `;

// export const UPDATE_MAINTENANCE_PLAN = gql`
//   mutation UpdateMaintenancePlan($updateMaintenancePlanInput: UpdateMaintenancePlanInput) @api(name: workspace) {
//     updateMaintenancePlan(updateMaintenancePlanInput: $updateMaintenancePlanInput) {
//       status
//       message
//     }
//   }
// `;
