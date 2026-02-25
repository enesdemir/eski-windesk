export enum CompositeRoles {
  EndUser = 'end_user',
  Technician = 'technician',
  Manager = 'manager',
  PowerUser = 'power_user',
  Admin = 'admin',
  AssetManager = 'asset_manager',
  MaintenanceManager = 'maintenance_manager',
  Management = 'management',
  ServiceManager = 'services_manager',
  HelpDeskUser = 'helpdesk_user',
  WarehouseUser = 'warehouse_user',
  SystemAdmin = 'system_admin',
  SpaceManager = 'space_manager',
  EmployeeManager = 'employee_manager',
  SupportPlanner = 'support_planner',
  SupportManager = 'support_manager',
  SupportStaff = 'support_staff',
  SupportHelpdesk = 'support_helpdesk',
  OperationManager = 'operation_manager',
  OperationUser = 'operation_user',
  CallCenterOperator = 'callcenter_operator',
  BackofficeOffier = 'backoffice_offier',
  WorkspaceManager = 'workspace-manager',
  ApplicationAdmin = 'application_admin',
  AssetLocationManager='asset_location_manager',
  User_Group_Administrator = 'user_group_administrator',
  HelpDeskManager = 'helpdesk_manager',
  HelpDeskOperator = 'helpdesk_operator',
  PerformanceReportsUser = 'performance_reports_user',
  AudioRecordingUser='audio_recording_user' 

}

export enum SubRoles {
  CreateWorkorder = 'create_workorder',
  UpdateWorkorder = 'update_workorder',
  ReadWorkorder = 'read_workorder',

  CreateIssue = 'create_issue',
  UpdateIssue = 'update_issue',
  ReadIssue = 'read_issue',

  CreateAssetComponent = 'create_asset_component',
  UpdateAssetComponent = 'update_asset_component',
  ReadAssetComponent = 'read_asset_component',
  DeleteAssetComponent = 'delete_asset_component',

  CreateAssetDefinitions = 'create_asset_definitions',
  UpdateAssetDefinitions = 'update_asset_definitions',
  ReadAssetDefinitions = 'read_asset_definitions',
  DeleteAssetDefinitions = 'delete_asset_definitions',

  CreateMaterial = 'create_material',
  UpdateMaterial = 'update_material',
  ReadMaterial = 'read_material',
  DeleteMaterial = 'delete_material',

  CreateResource = 'create_resource',
  UpdateResource = 'update_resource',
  ReadResource = 'read_resource',
  DeleteResource = 'delete_resource',

  CreateWarehouse = 'create_warehouse',
  UpdateWarehouse = 'update_warehouse',
  ReadWarehouse = 'read_warehouse',
  DeleteWarehouse = 'delete_warehouse',

  CreateMaintenance = 'create_maintenance',
  UpdateMaintenance = 'update_maintenance',
  ReadMaintenance = 'read_maintenance',
  DeleteMaintenance = 'delete_maintenance',

  CreateMaintenanceChecklist = 'create_maintenance_checklist',
  UpdateMaintenanceChecklist = 'update_maintenance_checklist',
  ReadMaintenanceChecklist = 'read_maintenance_checklist',
  DeleteMaintenanceChecklist = 'delete_maintenance_checklist',

  CreateSupportServices = 'create_support_services',
  UpdateSupportServices = 'update_support_services',
  ReadSupportServices = 'read_support_services',
  DeleteSupportServices = 'delete_support_services',

  CreateSupportChecklist = 'create_support_checklist',
  UpdateSupportChecklist = 'update_support_checklist',
  ReadSupportChecklist = 'read_support_checklist',
  DeleteSupportChecklist = 'delete_support_checklist',

  CreateSLA = 'create_sla',
  UpdateSLA = 'update_sla',
  ReadSLA = 'read_sla',
  DeleteSLA = 'delete_sla',

  CreateSLACalendar = 'create_sla_calendar',
  UpdateSLACalendar = 'update_sla_calendar',
  ReadSLACalendar = 'read_sla_calendar',
  DeleteSLACalendar = 'delete_sla_calendar',

  CreateArchitecture = 'create_architecture',
  UpdateArchitecture = 'update_architecture',
  ReadArchitecture = 'read_architecture',
  DeleteArchitecture = 'delete_architecture',

  CreateContactList = 'create_contact_list',
  UpdateContactList = 'update_contact_list',
  ReadContactList = 'read_contact_list',
  DeleteContactList = 'delete_contact_list',

  CreateUser = 'create_user',
  UpdateUser = 'update_user',
  ReadUser = 'read_user',
  DeleteUser = 'delete_user',

  CreateWorkspace = 'create_workspace',
  UpdateWorkspace = 'update_workspace',
  ReadWorkspace = 'read_workspace',
  DeleteWorkspace = 'delete_workspace',

  CreateFacilityDefinitions = 'create_facility_definitions',
  UpdateFacilityDefinitions = 'update_facility_definitions',
  ReadFacilityDefinitions = 'read_facility_definitions',
  DeleteFacilityDefinitions = 'delete_facility_definitions',

  updateUserGroup='updateUserGroup',
}
