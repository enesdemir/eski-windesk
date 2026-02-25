/**
 * Keycloak Role Enum
 */
export enum UserRoles {
  ADMIN = 'workorder_client_role_admin',
  USER = 'workorder_client_role_user',

  WORKSPACE_VIEW = 'workspace_view',
  WORKSPACE_CREATE = 'workspace_create',
  WORKSPACE_UPDATE = 'workspace_update',
  WORKSPACE_DELETE = 'workspace_delete',
  WORKSPACE_USER_ADMIN = 'workspace_user_admin',
  WORKSPACE_ADMIN = 'workspace_admin',
  WORKSPACE_MANAGER = 'workspace_manager',

  CLASSIFICATION_VIEW = 'classification_view',
  CLASSIFICATION_CREATE = 'classification_create',
  CLASSIFICATION_UPDATE = 'classification_update',
  CLASSIFICATION_DELETE = 'classification_delete',

  WORKFLOW_VIEW = 'workflow_view',
  WORKFLOW_CREATE = 'workflow_create',
  WORKFLOW_UPDATE = 'workflow_update',
  WORKFLOW_DELETE = 'workflow_delete',

  TASK_VIEW = 'task_view',
  TASK_CREATE = 'task_create',
  TASK_UPDATE = 'task_update',
  TASK_DELETE = 'task_delete',

  DMN_CREATE = 'dmn_create',
  DMN_VIEW = 'dmn_view',
  DMN_UPDATE = 'dmn_update',
  DMN_DELETE = 'dmn_delete',

  WORKSPACE_RESOURCE_CREATE = 'workspace_resource_create',
  WORKSPACE_RESOURCE_VIEW = 'workspace_resource_view',
  WORKSPACE_RESOURCE_UPDATE = 'workspace_resource_update',
  WORKSPACE_RESOURCE_DELETE = 'workspace_resource_delete',

  // ADMIN = 'facility_client_role_admin',
  // CLASSIFICATION_VIEW = 'classification_view',
  // CLASSIFICATION_CREATE = 'classification_create',
  // CLASSIFICATION_UPDATE = 'classification_update',
  // CLASSIFICATION_DELETE = 'classification_delete',
  // CONTACT_VIEW = 'contact_view',
  // CONTACT_CREATE = 'contact_create',
  // CONTACT_UPDATE = 'contact_update',
  // CONTACT_DELETE = 'contact_delete',
  // CONTACT_EXPORT = 'contact_export',
  // STRUCTURE_VIEW = 'structure_view',
  // STRUCTURE_CREATE = 'structure_create',
  // STRUCTURE_UPDATE = 'structure_update',
  // STRUCTURE_DELETE = 'structure_delete',
  // STRUCTURE_EXPORT = 'structure_export',
  // JOINTSPACE_VIEW = 'jointspace_view',
  // JOINTSPACE_CREATE = 'jointspace_create',
  // JOINTSPACE_UPDATE = 'jointspace_update',
  // JOINTSPACE_DELETE = 'jointspace_delete',
  // JOINTSPACE_EXPORT = 'jointspace_export',
  // ZONE_VIEW = 'zone_view',
  // ZONE_CREATE = 'zone_create',
  // ZONE_UPDATE = 'zone_update',
  // ZONE_DELETE = 'zone_delete',
  // ZONE_EXPORT = 'zone_export',

  // USER = 'facility_client_role_user',
}
