

import { CompositeRoles, SubRoles } from 'src/common/const/roles.enum';

export const rolesData = {
  composite: [
    { id: 1, name: CompositeRoles.EndUser, description: 'v1' },
    { id: 2, name: CompositeRoles.Technician, description: 'v1' },
    { id: 3, name: CompositeRoles.Manager, description: 'v1' },
    { id: 4, name: CompositeRoles.PowerUser, description: 'v1' },
    { id: 5, name: CompositeRoles.Admin, description: 'v1' },
    { id: 6, name: CompositeRoles.AssetManager, description: 'v1' },
    { id: 7, name: CompositeRoles.MaintenanceManager, description: 'v1' },
    { id: 8, name: CompositeRoles.Management, description: 'v1' },
    { id: 9, name: CompositeRoles.ServiceManager, description: 'v1' },
    { id: 10, name: CompositeRoles.HelpDeskUser, description: 'v1' },
    { id: 11, name: CompositeRoles.WarehouseUser, description: 'v1' },
    { id: 12, name: CompositeRoles.SystemAdmin, description: 'v1' },
    { id: 13, name: CompositeRoles.SpaceManager, description: 'v1' },
    { id: 14, name: CompositeRoles.EmployeeManager, description: 'v1' },
    { id: 15, name: CompositeRoles.SupportPlanner, description: 'v1' },
    { id: 16, name: CompositeRoles.SupportManager, description: 'v1' },
    { id: 17, name: CompositeRoles.SupportStaff, description: 'v1' },
    { id: 18, name: CompositeRoles.SupportHelpdesk, description: 'v1' },
    { id: 19, name: CompositeRoles.OperationManager, description: 'v1' },
    { id: 20, name: CompositeRoles.OperationUser, description: 'v1' },
    { id: 21, name: CompositeRoles.CallCenterOperator, description: 'v1' },
    { id: 22, name: CompositeRoles.BackofficeOffier, description: 'v1' },
    { id: 23, name: CompositeRoles.WorkspaceManager, description: 'v1' },
    { id: 24, name: CompositeRoles.ApplicationAdmin, description: 'v1' },
    { id: 25, name: CompositeRoles.AssetLocationManager, description: 'v1' },
    { id: 26, name: CompositeRoles.User_Group_Administrator, description: 'v1' },
    { id: 27, name: CompositeRoles.HelpDeskManager, description: 'v1' },
    { id: 28, name: CompositeRoles.HelpDeskOperator, description: 'v1' },
    { id: 29, name: CompositeRoles.PerformanceReportsUser, description: 'v1' },
    { id: 30, name: CompositeRoles.AudioRecordingUser, description: 'v1' },
  ],
  sub: [
    { name: SubRoles.CreateWorkorder, description: 'v1', relatedCompositeRoles: [1, 2, 3, 4, 5, 6, 7, 11, 12, 15, 17, 19, 20, 21, 22, 23,30] },
    { name: SubRoles.UpdateWorkorder, description: 'v1', relatedCompositeRoles: [1, 2, 3, 4, 5, 6, 7, 11, 12, 15, 17, 19, 20, 21, 22, 23,30] },
    {
      name: SubRoles.ReadWorkorder,
      description: 'v1',
      relatedCompositeRoles: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,30],
    },

    { name: SubRoles.CreateIssue, description: 'v1', relatedCompositeRoles: [1,5, 10, 18, 12] },
    { name: SubRoles.UpdateIssue, description: 'v1', relatedCompositeRoles: [1,5, 10, 18, 12] },
    {
      name: SubRoles.ReadIssue,
      description: 'v1',
      relatedCompositeRoles: [1,2, 3, 4, 5, 7, 10, 13, 14, 15, 16, 17, 18, 12],
    },

    {
      name: SubRoles.CreateAssetComponent,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23],
    },
    {
      name: SubRoles.UpdateAssetComponent,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23],
    },
    {
      name: SubRoles.ReadAssetComponent,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 6, 11, 13, 14, 15, 16, 17, 18, 23],
    },
    {
      name: SubRoles.DeleteAssetComponent,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23],
    },

    {
      name: SubRoles.CreateAssetDefinitions,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23, 25],
    },
    {
      name: SubRoles.UpdateAssetDefinitions,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23, 25],
    },
    {
      name: SubRoles.ReadAssetDefinitions,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 6, 11, 13, 14, 15, 16, 17, 18, 23, 25],
    },
    {
      name: SubRoles.DeleteAssetDefinitions,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 11, 23, 25],
    },

    { name: SubRoles.CreateMaterial, description: 'v1', relatedCompositeRoles: [2, 3, 4, 5, 12, 11, 23] },
    { name: SubRoles.UpdateMaterial, description: 'v1', relatedCompositeRoles: [2, 3, 4, 5, 12, 11, 23] },
    {
      name: SubRoles.ReadMaterial,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 11, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteMaterial, description: 'v1', relatedCompositeRoles: [2, 3, 4, 5, 12, 11, 23] },

    { name: SubRoles.CreateResource, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },
    { name: SubRoles.UpdateResource, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },
    {
      name: SubRoles.ReadResource,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 11, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteResource, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },

    { name: SubRoles.CreateWarehouse, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },
    { name: SubRoles.UpdateWarehouse, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },
    {
      name: SubRoles.ReadWarehouse,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 11, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteWarehouse, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 11, 16, 23] },

    {
      name: SubRoles.CreateMaintenance,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7, 11],
    },
    {
      name: SubRoles.UpdateMaintenance,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7, 11],
    },
    {
      name: SubRoles.ReadMaintenance,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 6, 7, 11, 13, 14, 15, 16, 17, 18],
    },
    {
      name: SubRoles.DeleteMaintenance,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7, 11],
    },

    {
      name: SubRoles.CreateMaintenanceChecklist,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7],
    },
    {
      name: SubRoles.UpdateMaintenanceChecklist,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7],
    },
    {
      name: SubRoles.ReadMaintenanceChecklist,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 6, 7, 13, 14, 15, 16, 17, 18],
    },
    {
      name: SubRoles.DeleteMaintenanceChecklist,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 6, 7],
    },

    { name: SubRoles.CreateSupportServices, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 15, 16, 17, 19, 20, 21, 22, 23,30] },
    { name: SubRoles.UpdateSupportServices, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 15, 16, 17, 19, 20, 21, 22, 23,30] },
    {
      name: SubRoles.ReadSupportServices,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,30],
    },
    { name: SubRoles.DeleteSupportServices, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 15, 16, 17] },

    { name: SubRoles.CreateSupportChecklist, description: 'v1', relatedCompositeRoles: [3, 5, 12, 15, 16, 17, 23] },
    { name: SubRoles.UpdateSupportChecklist, description: 'v1', relatedCompositeRoles: [3, 5, 12, 15, 16, 17, 23] },
    {
      name: SubRoles.ReadSupportChecklist,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 10, 12, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteSupportChecklist, description: 'v1', relatedCompositeRoles: [3, 5, 12, 15, 16, 17, 23] },

    { name: SubRoles.CreateSLA, description: 'v1', relatedCompositeRoles: [5, 12, 9, 10, 23] },
    { name: SubRoles.UpdateSLA, description: 'v1', relatedCompositeRoles: [5, 12, 10, 23] },
    {
      name: SubRoles.ReadSLA,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 12, 10, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteSLA, description: 'v1', relatedCompositeRoles: [5, 12, 10, 23] },

    { name: SubRoles.CreateSLACalendar, description: 'v1', relatedCompositeRoles: [5, 12, 9, 10, 23] },
    { name: SubRoles.UpdateSLACalendar, description: 'v1', relatedCompositeRoles: [5, 12, 10, 23] },
    {
      name: SubRoles.ReadSLACalendar,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 7, 12, 10, 13, 14, 15, 16, 17, 18, 23],
    },
    { name: SubRoles.DeleteSLACalendar, description: 'v1', relatedCompositeRoles: [5, 12, 10, 23] },

    { name: SubRoles.CreateArchitecture, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 9, 11, 13] },
    { name: SubRoles.UpdateArchitecture, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 9, 11, 13] },
    {
      name: SubRoles.ReadArchitecture,
      description: 'v1',
      relatedCompositeRoles: [1, 2, 3, 4, 5, 12, 6, 7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,30],
    },
    { name: SubRoles.DeleteArchitecture, description: 'v1', relatedCompositeRoles: [3, 4, 5, 12, 9, 11, 13] },

    { name: SubRoles.CreateContactList, description: 'v1', relatedCompositeRoles: [5, 12, 9, 11, 13] },
    { name: SubRoles.UpdateContactList, description: 'v1', relatedCompositeRoles: [5, 12, 9, 11, 13] },

    {
      name: SubRoles.ReadContactList,
      description: 'v1',
      relatedCompositeRoles: [2, 3, 4, 5, 10, 12, 6, 7, 9, 11, 13, 14, 15, 16, 17, 18, 23],
    },

    { name: SubRoles.DeleteContactList, description: 'v1', relatedCompositeRoles: [5, 12, 9, 11, 13] },

    { name: SubRoles.CreateUser, description: 'v1', relatedCompositeRoles: [5, 12, 14] },
    { name: SubRoles.UpdateUser, description: 'v1', relatedCompositeRoles: [5, 12, 14, 23] },
    {
      name: SubRoles.ReadUser,
      description: 'v1',
      relatedCompositeRoles: [1,2, 3, 4, 5, 6, 7, 10, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 27, 28, 29,30],
    },
    { name: SubRoles.DeleteUser, description: 'v1', relatedCompositeRoles: [5, 12, 14] },

    { name: SubRoles.CreateWorkspace, description: 'v1', relatedCompositeRoles: [5, 12, 23] },
    {
      name: SubRoles.UpdateWorkspace,
      description: 'v1',
      relatedCompositeRoles: [1,2, 3, 4, 5, 12, 6, 7, 8, 9, 10, 11, 23],
    },
    {
      name: SubRoles.ReadWorkspace,
      description: 'v1',
      relatedCompositeRoles: [1,2, 3, 4, 5, 12, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 21, 22, 23,30],
    },
    { name: SubRoles.DeleteWorkspace, description: 'v1', relatedCompositeRoles: [5, 12, 23] },

    {
      name: SubRoles.CreateFacilityDefinitions,
      description: 'v1',

      relatedCompositeRoles: [5, 12,14, 23],
    },
    {
      name: SubRoles.UpdateFacilityDefinitions,
      description: 'v1',

      relatedCompositeRoles: [5, 12, 23],
    },
    {
      name: SubRoles.ReadFacilityDefinitions,
      description: 'v1',

      relatedCompositeRoles: [2, 3, 4, 5, 12, 11, 9, 7, 10, 13, 14, 15, 16, 17, 18, 23],
    },
    {
      name: SubRoles.DeleteFacilityDefinitions,
      description: 'v1',

      relatedCompositeRoles: [5, 12, 23],
    },
     { name: SubRoles.updateUserGroup, description: 'v1', relatedCompositeRoles: [26] },
  ],
};
