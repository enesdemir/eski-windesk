export interface WorkOrderOrganizationInterface<T> {
  /**
   * Create method  for Repository
   */
  createDefaultTaskTypeAndClassifications(header: any): any;
  createFaultTaskType(header: any): any;
  createFaultWorkflow(header: any): any;
  createIssueTaskType(header: any): any;
  createIssueWorkflow(header: any): any;
  createMaterialRequestTaskType(header: any): any;
  createMaterialRequestWorkflow(header: any): any;
  createMaintenanceTaskType(header: any): any;
  createMaintenanceWorkflow(header: any): any;

  createSupportTaskType(header: any): any;
  createSupportWorkflow(header: any): any;
  createSupportStatuses(header: any): any;
  createCheckListType(header: any): any;
  createCalendar(header: any): any;

  createMaintenancePriority(header: any): any;

  createAdditionalNodes(header: any): any;
  createMaintenanceStatuses(header: any): any;
  createChecklistValueStatuses(header);

  createAllNodes(header);
  createSchedulerStatusNodes(header);

  rootCausesTr(header)
  rootCausesEn(header)
   createGecici(header);
   createEntegrationMainNodes(header)
   createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(header);
   sequence(header);

   createAllNodesForIssueAndMaterialAR(header)

   createAllNodesForOtherTaskTypeAR(header)
   createFaultAdditionalSupportMaintenanceSupportTaskTypeAR(header)
   createMaterialRequestTaskTypeAR(header)
   createIssueTaskTypeAr(header)
   arabicClassifications(header)

    workFlowUniqnessUpgrade(header)
    stateUniqnessUpgrade(header)
}
