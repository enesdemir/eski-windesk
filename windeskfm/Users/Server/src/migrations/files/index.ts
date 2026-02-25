// This file will export all migration classes
// Migrations will be automatically added here when generated

import { RemoveDuplicateUsersMigration } from './001-remove-duplicate-users.migration';
import { CreateUidUserMigration } from './002-create-uid-user.migration';
import { AddVirtualWorkspaceMainNodeToRootNodeMigration } from './003-add-virtual-workspace-main-node-to-root-node.migration';
import { AddVirtualRequestTypeMainNodeToRootNodeMigration } from './004-add-virtual-request-type-main-node-to-root-node.migration';
import { IsSystemUserUpdateMigration } from './005-is-system-user-update.migration';
import { ClassificationQueryNodeMigration } from './006-classification-query-node.migration';

export const ALL_MIGRATIONS = [
  RemoveDuplicateUsersMigration,
  CreateUidUserMigration,
  AddVirtualWorkspaceMainNodeToRootNodeMigration,
  AddVirtualRequestTypeMainNodeToRootNodeMigration,
  IsSystemUserUpdateMigration,
  ClassificationQueryNodeMigration
]; 