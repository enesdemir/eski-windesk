// This file will export all migration classes
// Migrations will be automatically added here when generated

import { TaskPriorityHighMigration } from './001-task_priority_high.migration';
import { IssueTaskTypePropertyAppointmentDateMigration } from './002-issue-task-type-property-appointment-date.migration';
import { ActivateLanguageArabicMigration } from './003-activate-language-arabic.migration';
import { AddArabicIssueTypeClassToOtherServiceNodeMigration } from './004-add-arabic-issue-type-class-to-other-service-node.migration';
import { MakingAdditionalSupportRootCauseTaskTypePropertyPassiveMigration } from './005-making-additional-support-root-cause-task-type-property-passive.migration';
import { IndexTaskRelatedPropsMigration } from './006-index-task-related-props.migration';
import { SetReferenceIdToWorkflowAndStateMainNodesMigration } from './007-set-reference-id-to-workflow-and-state-main-nodes.migration';
import { SetReferenceIdToMainStatesNodesMigration } from './008-set-reference-id-to-main-states-nodes.migration';
import { SLACalculationClassificationsMigration } from './009-sla-calculation-classifications.migration';
import { AddAllLangsIssueTypeClassToOtherServiceNodeMigration } from './010-add-all-langs-issue-type-class-to-other-service-node.migration';
import { CreateSlaPenaltyEquationAndParametersRootNodesMigration } from './011-create-sla-penalty-equation-and-parameters-root-nodes.migration';
import { SetPenaltyLabelToSlaPenaltyParameterNodesMigration } from './012-set_penalty_label_to_sla_penalty_parameter_nodes.migration';
import { NewAreaClassClassificaionForSlaCalculationMigration } from './013-new-area-class-classificaion-for-sla-calculation.migration';
import { CreateescalationsequenceMigration } from './014-createescalationsequence.migration';
import { SetPenaltyLabelToIssueRequestTypeMigration } from './015-set_penalty_label_to_issue_request_type_.migration';
import { TaskIsfinishedPropsMigration } from './016-task_isfinished_props.migration';
import { SetFinishedStatePropFinishedAsTrueMigration } from './017-set_finished_state_prop_finished_as_true.migration';
import { ClassificationQueryNodeMigration } from './018-classification-query-node.migration';
import { CreateCallSequenceMigration } from './019-create-call-sequence.migration';
import { SitemanagementMigration } from './020-sitemanagement.migration';
import { UpdateSiemensFaultTaskTypePropForeignurlMigration } from './021-update_siemens_fault_task_type_prop_foreignurl.migration';
import { AddComponentRelationOutPropToIssueTaskTypeMigration } from './022-add_component_relation_out_prop_to_issue_task_type.migration';
import { SetIshelpdeskrootcausePropFalseIfThereIsNoThisPropInRootCauseClassificationMigration } from './023-set-ishelpdeskrootcause-prop-false-if-there-is-no-this-prop-in-root-cause-classification.migration';
import { AddOriginiatedRelationVatiableToIssueTaskTypeMigration } from './024-add_originiated_relation_vatiable_to_issue_task_type.migration';
import { AddIsidentityCardTaskPropertyToAdditionalSupportTasktypeMigration } from './025-add_isidentity_card_task_property_to_additional_support_tasktype.migration';
import { AddComplaintTaskTypeToWorkorderTaskSystemMigration } from './026-add-complaint-task-type-to-workorder-task-system.migration';
import { AddComplaintWorkflowToTaskWorkflpwSystemMigration } from './027-add_complaint_workflow_to_task_workflpw_system.migration';
import { AddComplaintSequenceMigration } from './028-add_complaint_sequence.migration';
import { AddIsidentitycardtaskPropertyToTaskMigration } from './029-add-isidentitycardtask-property-to-task.migration';
import { AddmaterialrequestcategoryMigration } from './030-addmaterialrequestcategory.migration';

export const ALL_MIGRATIONS = [
  TaskPriorityHighMigration,
  IssueTaskTypePropertyAppointmentDateMigration,
  ActivateLanguageArabicMigration,
  AddArabicIssueTypeClassToOtherServiceNodeMigration,
  MakingAdditionalSupportRootCauseTaskTypePropertyPassiveMigration,
  IndexTaskRelatedPropsMigration,
  SetReferenceIdToWorkflowAndStateMainNodesMigration,
  SetReferenceIdToMainStatesNodesMigration,
  SLACalculationClassificationsMigration,
  AddAllLangsIssueTypeClassToOtherServiceNodeMigration,
  CreateSlaPenaltyEquationAndParametersRootNodesMigration,
  SetPenaltyLabelToSlaPenaltyParameterNodesMigration,
  NewAreaClassClassificaionForSlaCalculationMigration,
  CreateescalationsequenceMigration,
  SetPenaltyLabelToIssueRequestTypeMigration,
  TaskIsfinishedPropsMigration,
  SetFinishedStatePropFinishedAsTrueMigration,
  ClassificationQueryNodeMigration,
  CreateCallSequenceMigration,
  SitemanagementMigration,
  UpdateSiemensFaultTaskTypePropForeignurlMigration,
  AddComponentRelationOutPropToIssueTaskTypeMigration,
  SetIshelpdeskrootcausePropFalseIfThereIsNoThisPropInRootCauseClassificationMigration,
  AddOriginiatedRelationVatiableToIssueTaskTypeMigration,
  AddIsidentityCardTaskPropertyToAdditionalSupportTasktypeMigration,
  AddComplaintTaskTypeToWorkorderTaskSystemMigration,
  AddComplaintWorkflowToTaskWorkflpwSystemMigration,
  AddComplaintSequenceMigration,
  AddIsidentitycardtaskPropertyToTaskMigration,
  AddmaterialrequestcategoryMigration
]; 