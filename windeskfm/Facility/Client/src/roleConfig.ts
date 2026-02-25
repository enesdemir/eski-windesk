// src/config/roleConfig.ts
import { MenuRole } from "@/Enums/User/user.enum";

export const RoleAccessMap: Record<string, MenuRole[]> = {
  "/": [
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.EmployeeManager,
    MenuRole.AssetManager,
    MenuRole.SpaceManager,
    MenuRole.Admin,
    MenuRole.SystemAdmin,
    MenuRole.PowerUser,
    MenuRole.EndUser,
    MenuRole.OperationUser,
  ],

  "under-construction": [
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.EmployeeManager,
    MenuRole.AssetManager,
    MenuRole.SpaceManager,
    MenuRole.Admin,
    MenuRole.PowerUser,
    MenuRole.EndUser,
    MenuRole.OperationUser,
    MenuRole.SystemAdmin,
  ],
  
  "task-operations": [MenuRole.PowerUser],
  "system-administration": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "general-settings": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "company-information": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "time-date-settings": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "language-settings": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],

  "system-classifications": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "work-order-classifications": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "user-classifications": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],
  "employee-classifications": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin],

  "system-integration": [MenuRole.SystemAdmin],
  "mail-server": [MenuRole.SystemAdmin],
  "sms-provider": [MenuRole.SystemAdmin],
  "bms-integration": [MenuRole.SystemAdmin],
  "iot-integration": [MenuRole.SystemAdmin],
  "3rd-party-integrations": [MenuRole.SystemAdmin],

  "facility-administrations": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  workspaces: [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],
  "workspaces/:id": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "user-role-management": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "user-management": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "role-management": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "sla-management": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "sla-definition": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "sla-calendar": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager, MenuRole.ApplicationAdmin],

  "notification-templates": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "notification-template/email": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "notification-template/mobile": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "sms-templates": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "analytics-reports": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WarehouseUser,
    MenuRole.EmployeeManager,
    MenuRole.AssetManager,
    MenuRole.SpaceManager,
    MenuRole.WorkspaceManager,
    MenuRole.PerformanceReportsUser,
    MenuRole.HelpDeskOperator,
    MenuRole.HelpDeskManager,
  ],
  "technical-services-reports": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-reports": [
    //todo real roles will be added
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "failure-analytics": [
    //todo real roles will be added
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "service-performance": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "employee-user-reports":[
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "support-services": [
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportStaff,
  ],

  "support-request-reports": [
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "customer-satisfaction": [
    //todo real roles will be added
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "resolution-analytics": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "space-occupancy-reports": [
    //todo real roles will be added
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "space-utilization-analytics": [
    //todo real roles will be added
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "space-planning-insights": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "operation-reports-header": [
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.PerformanceReportsUser,
    MenuRole.HelpDeskOperator,
    MenuRole.HelpDeskManager,
  ],

  "workflow-reports": [
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "response-time-analytics": [
    //todo real roles will be added
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "process-optimization": [
    //todo real roles will be added    MenuRole.OperationManager,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "performance-analytics": [
    MenuRole.EmployeeManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "training-insights": [
    //todo real roles will be added
    MenuRole.EmployeeManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "material-warehouse": [
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
  ],

  "inventory-reports": [
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
  ],

  "consumption-analytics": [
    //todo real roles will be added
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
  ],

  "replenishment-analytics": [
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
  ],

  "employee-reports-header": [
    MenuRole.EmployeeManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "attendance-reports": [
    MenuRole.EmployeeManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "asset-reports-header": [
    MenuRole.AssetManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "asset-status-reports": [
    MenuRole.AssetManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "asset-performance": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-analytics": [
    //todo real roles will be added
    MenuRole.AssetManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "space-reports": [
    MenuRole.SpaceManager,
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SupportManager,
  ],
  "sla-definitions": [
    MenuRole.SystemAdmin,
  ],
  "system-definitions": [
    MenuRole.SystemAdmin,
  ],
  "space-definitions-analytics": [
    MenuRole.SystemAdmin,
  ],
  "employee-user-definitions": [
    MenuRole.SystemAdmin,
  ],

  announcement: [
    MenuRole.SystemAdmin,
    MenuRole.HelpDeskUser, //Technic Help Desk User<
    MenuRole.SupportHelpdesk,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "sla-monitoring-reports": [
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportStaff,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
  ],
  "requesttype-data-reports": [
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportStaff,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportHelpdesk,
  ],
  

  "announcement-header": [
    MenuRole.SystemAdmin,
    MenuRole.HelpDeskUser, //Technic Help Desk User<
    MenuRole.SupportHelpdesk,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "announcement-header2": [
    MenuRole.SystemAdmin,
    MenuRole.HelpDeskUser, //Technic Help Desk User<
    MenuRole.SupportHelpdesk,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "emergency-alerts": [
    MenuRole.SystemAdmin,
    MenuRole.HelpDeskUser, //Technic Help Desk User<
    MenuRole.SupportHelpdesk,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "sms-alerts": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "mobile-alerts": [
    MenuRole.SystemAdmin,
    MenuRole.HelpDeskUser, //Technic Help Desk User<
    MenuRole.SupportHelpdesk,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "employee-management": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "employee-header": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  employee: [MenuRole.SystemAdmin, MenuRole.EmployeeManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "employee-companies": [MenuRole.SystemAdmin, MenuRole.EmployeeManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "employee-shifts": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "company-associations": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "shift-management": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "shift-definitions": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "employee-ID-card": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "ID-card-printing": [
    MenuRole.SystemAdmin,
    MenuRole.EmployeeManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "card-operation": [MenuRole.SystemAdmin, MenuRole.EmployeeManager, MenuRole.WorkspaceManager],

  "space-management": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "space-definitions": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  architecture: [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "space-list": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "space-classifications": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "space-modification": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "merge-space": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "split-spaces": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "space-sticker-builder": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "component-sticker-builder": [MenuRole.SystemAdmin, MenuRole.AssetManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  zone: [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  assets: [MenuRole.SystemAdmin, MenuRole.AssetManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "asset-management": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.AssetLocationManager
  ],
  "asset-definitions-header": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.AssetLocationManager
  ],
  "asset-definitions": [MenuRole.SystemAdmin, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "asset-components": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "asset-system": [MenuRole.SystemAdmin, MenuRole.AssetManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],
  "bms-alarm-actions": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "asset-location": [
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.AssetLocationManager
  ],
  "asset-library": [MenuRole.SystemAdmin, MenuRole.AssetManager, MenuRole.ApplicationAdmin, MenuRole.WorkspaceManager],

  "material-warehouse-management": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //warehouse officer
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "material-requests": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //warehouse officer
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "material-management": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //warehouse officer
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],
  "spare-part-management": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //warehouse officer
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  consumables: [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //warehouse officer
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "warehouse-management": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //todo bunu sor
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  warehouse: [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser, //todo bunu sor
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  //todo seperate the route !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  "task-list/:taskType": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.WarehouseUser, //TODO BUNU SOR
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportStaff,
  ],

  "operation-center": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "operation-help-desk": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "operation-dashboard": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "operation-call-center": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "operation-search": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],
  "backoffice": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "backoffice-sla-tracking": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "backoffice-service-performance": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "backoffice-survey": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "supports-service-requests": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "task-tree/helpdesk": [
    //todo seperate the route !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.WorkspaceManager,
  ],

  "support-help-desk": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "help-desk-dashboard/technic": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "help-desk-dashboard/support": [
    MenuRole.SystemAdmin,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
  ],

  "help-desk-dashboard/operation": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.WorkspaceManager,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.HelpDeskOperator
  ],

  "support-work-list": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskUser, //Technic Help Desk User
  ],

  //todo seperate the route !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  "workorder-search/:taskType/:sourceModule": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "technical-help-desk-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.HelpDeskOperator
  ],

  "support-help-desk-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "help-desk-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "fault-tasks-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "material-request-task-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "maintenance-tasks-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
  ],

  "additional-support-task-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.SupportStaff,
  ],

  "planned-support-task-search": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //Technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.Technician,
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportHelpdesk,
    MenuRole.SupportPlanner,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.SupportStaff,
  ],

  "support-service-tasks": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportStaff,
  ],

  "task-tree/Support": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportStaff,
  ],

  "planned-support": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.SupportStaff,
  ],

  "support-schedule": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "support-plan": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "support-plan/:id": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  //todo seperate the route !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  "checklist/:type": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.MaintenanceManager,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "support-services/:id": [
    MenuRole.SystemAdmin,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.WorkspaceManager,
  ],

  "tecnical-services": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "technical-services-request": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.HelpDeskUser,
    MenuRole.WorkspaceManager,
  ],

  "technical-work-list": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.HelpDeskUser, //Technic Help Desk User
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "reactive-support-work-orders": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.Technician,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "task-tree/Technical": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.Technician,
    MenuRole.ApplicationAdmin,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "preventive-maintenance": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-schedule": [
    MenuRole.SystemAdmin,
    MenuRole.Manager, //technic manager
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-planning": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-planning/:id": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "maintenance-performance": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  //***************************************************************

  "end-user": [MenuRole.SystemAdmin, MenuRole.PowerUser, MenuRole.EndUser, MenuRole.Admin],

  "my-performance": [
    MenuRole.SystemAdmin,
    MenuRole.MaintenanceManager,
    MenuRole.Manager,
    MenuRole.SupportStaff,
    MenuRole.PowerUser,
    MenuRole.AssetManager,
    MenuRole.SupportManager,
    MenuRole.Admin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  myInventory: [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "help-desk": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.ApplicationAdmin,
    MenuRole.WorkspaceManager,
    MenuRole.HelpDeskOperator
  ],

  "component-history": [],

  "asset-systems": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "system-component": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "asset-classifications": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "asset-Comp-Table": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "facility-Comp-Table": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "warehouse/:id": [MenuRole.SystemAdmin, MenuRole.WarehouseUser, MenuRole.WorkspaceManager],

  "asset-library-view": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "asset-tag": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  analytics: [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.ServiceManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "dashboard/:type": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.SupportStaff,
    MenuRole.Admin,
    MenuRole.SupportManager,
    MenuRole.PowerUser,
    MenuRole.AssetManager,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "calendar/Technical": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.SupportStaff,
    MenuRole.Admin,
    MenuRole.SupportManager,
    MenuRole.PowerUser,
    MenuRole.AssetManager,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "calendar/Support": [
    MenuRole.SystemAdmin,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.SupportStaff,
    MenuRole.Admin,
    MenuRole.SupportManager,
    MenuRole.PowerUser,
    MenuRole.AssetManager,
    MenuRole.MaintenanceManager,
    MenuRole.WorkspaceManager,
  ],

  "form-builder": [MenuRole.Admin, MenuRole.SystemAdmin],
  "system-settings": [],

  tasktypes: [MenuRole.Admin, MenuRole.SystemAdmin],

  "decision-model-notations": [MenuRole.Admin, MenuRole.SystemAdmin],

  user: [MenuRole.Admin, MenuRole.SystemAdmin],

  "assign-role-to-group": [MenuRole.Admin, MenuRole.SystemAdmin],

  "operations-center": [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.ServiceManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  spaces: [
    MenuRole.SystemAdmin,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.SpaceManager,
    MenuRole.ServiceManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "contact-list": [
    MenuRole.SystemAdmin,
    MenuRole.Admin,
    MenuRole.ServiceManager,
    MenuRole.SpaceManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "asset-classifications/fileimportwithcode": [MenuRole.SystemAdmin, MenuRole.WarehouseUser, MenuRole.WorkspaceManager],

  "asset-classifications/fileimportwithcodeonelevel": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "asset-classifications/fileimportwithoutcode": [
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "asset-classifications/fileimportcheck": [MenuRole.SystemAdmin, MenuRole.WarehouseUser, MenuRole.WorkspaceManager],

  "space-classifications/fileimportwithcode": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.WorkspaceManager],

  "space-classifications/fileimportwithcodeonelevel": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.WorkspaceManager,
  ],

  "space-classifications/fileimportwithoutcode": [
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.WorkspaceManager,
  ],

  "space-classifications/fileimportcheck": [MenuRole.SystemAdmin, MenuRole.SpaceManager, MenuRole.WorkspaceManager],

  "work-order-classifications/fileimportwithcode": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager],

  "work-order-classifications/fileimportwithoutcode": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager],

  "work-order-classifications/fileimportcheck": [MenuRole.SystemAdmin, MenuRole.WorkspaceManager],

  "work-place": [MenuRole.SystemAdmin, MenuRole.Admin, MenuRole.WorkspaceManager],

  "folderproject/:id": [MenuRole.SystemAdmin, MenuRole.Admin, MenuRole.WorkspaceManager],

  //***************************************************************
  //***************************************************************

  "asset-types": [
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.SystemAdmin,
    MenuRole.AssetManager,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  spares: [
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  resource: [
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.SupportManager,
    MenuRole.SystemAdmin,
    MenuRole.WarehouseUser,
    MenuRole.WorkspaceManager,
  ],

  "emlak-yonetim": [
    MenuRole.Manager,
    MenuRole.MaintenanceManager,
    MenuRole.Technician,
    MenuRole.HelpDeskUser,
    MenuRole.SupportManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WorkspaceManager,
    MenuRole.WarehouseUser,
    MenuRole.EmployeeManager,
    MenuRole.AssetManager,
    MenuRole.SpaceManager,
    MenuRole.Admin,
    MenuRole.PowerUser,
    //MenuRole.EndUser,
    MenuRole.OperationUser,
    MenuRole.SystemAdmin,
  ],
  "warehouse-reports": [
    MenuRole.EndUser,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.MaintenanceManager,
    MenuRole.Management,
    MenuRole.ServiceManager,
    MenuRole.HelpDeskUser,
    MenuRole.WarehouseUser,
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.EmployeeManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportManager,
    MenuRole.SupportStaff,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WorkspaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.AssetLocationManager,
    MenuRole.User_Group_Administrator,
  ],
    "help-desk-reports": [
    MenuRole.EndUser,
    MenuRole.Technician,
    MenuRole.Manager,
    MenuRole.PowerUser,
    MenuRole.Admin,
    MenuRole.AssetManager,
    MenuRole.MaintenanceManager,
    MenuRole.Management,
    MenuRole.ServiceManager,
    MenuRole.HelpDeskUser,
    MenuRole.WarehouseUser,
    MenuRole.SystemAdmin,
    MenuRole.SpaceManager,
    MenuRole.EmployeeManager,
    MenuRole.SupportPlanner,
    MenuRole.SupportManager,
    MenuRole.SupportStaff,
    MenuRole.SupportHelpdesk,
    MenuRole.OperationManager,
    MenuRole.OperationUser,
    MenuRole.CallCenterOperator,
    MenuRole.BackofficeOffier,
    MenuRole.WorkspaceManager,
    MenuRole.ApplicationAdmin,
    MenuRole.AssetLocationManager,
    MenuRole.User_Group_Administrator,
  ],
  "service-request-reports": [
      MenuRole.OperationManager,
      MenuRole.HelpDeskManager,
      MenuRole.HelpDeskOperator,
      MenuRole.OperationManager,
  ],
  "mym-management-reports": [
    MenuRole.HelpDeskManager,
    MenuRole.HelpDeskOperator,
    MenuRole.OperationManager,
  ],
  "mym-activity-reports": [
    MenuRole.PerformanceReportsUser,
    MenuRole.OperationManager,
  ],
  "category-protocol-reports": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.HelpDeskManager,
    MenuRole.HelpDeskOperator,
    MenuRole.OperationManager,
  ],
  "mym-call-center-reports": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.HelpDeskManager,
    MenuRole.HelpDeskOperator,
    MenuRole.OperationManager,
  ],

  "employee-detail-reports": [
    MenuRole.SystemAdmin,
    MenuRole.OperationManager,
    MenuRole.HelpDeskManager,
    MenuRole.HelpDeskOperator,
  ],

  "reports-page": [],
  shift: [],
  "time-attendance": [],
  "resource-definitions": [],
  "service-request": [],
  "service-monitoring": [],
  "help-desk-definitions": [],
  "quality-assurance": [],
  ohs: [],
  "management-reports": [],
  folderproject: [],
  "task-types": [],
  "language-file": [],
  myCalendar: [],
  formtree: [],
  formActionTest: [],
  testtable: [],
  "notification-template": [],
  unauthorized: [],
  "/workspacetree": [],
  "/workspacetree:id": [],
  "/emailTemplate": [],
  "/404": [],
  "*": [],
};
