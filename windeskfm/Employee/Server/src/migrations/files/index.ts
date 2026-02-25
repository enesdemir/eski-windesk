// This file will export all migration classes
// Migrations will be automatically added here when generated

import { AddVirtualWorkspaceMainNodeToRootNodeMigration } from './001-add_virtual_workspace_main_node_to_root_node.migration';
import { AddVirtualRequestTypeMainNodeToRootNodeMigration } from './002-add_virtual_request_type_main_node_to_root_node.migration';
import { AdduidToAllNodesTriggerMigration } from './003-adduid_to_all_nodes_trigger.migration';
import { DropUniqueConstraintOnCardNumberMigration } from './004-drop_unique_constraint_on_card_number.migration';
export const ALL_MIGRATIONS = [
  AddVirtualWorkspaceMainNodeToRootNodeMigration,
  AddVirtualRequestTypeMainNodeToRootNodeMigration,
  AdduidToAllNodesTriggerMigration,
  DropUniqueConstraintOnCardNumberMigration
]; 