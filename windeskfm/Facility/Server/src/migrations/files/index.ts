// This file will export all migration classes
// Migrations will be automatically added here when generated

import { CanRentAddedToSpaceMigration } from './001-can_rent_added_to_space.migration';
import { DeleteSpaceUsageTypeClassificationMigration } from './002-delete-space-usage-type-classification.migration';
import { AddSpacePriorityToTypesAndClassificationMigration } from './003-add-space-priority-to-types-and-classification.migration';
import { AddSpacePriorityToClassificationMigration } from './004-add-space-priority-to-classification.migration';
import { AddSpaceSubPriorityToClassificationMigration } from './005-add-space-sub-priority-to-classification.migration';
import { FacilityMeasurementUnitMainNodesMigration } from './006-facility-measurement-unit-main-nodes.migration';
import { FacilityMeasurementUnitSubNodesMigration } from './007-facility-measurement-unit-sub-nodes.migration';
import { PhonenumberpropertyForSpacetypeMigration } from './008-phonenumberproperty-for-spacetype.migration';

export const ALL_MIGRATIONS = [
  CanRentAddedToSpaceMigration,
  DeleteSpaceUsageTypeClassificationMigration,
  AddSpacePriorityToTypesAndClassificationMigration,
  AddSpacePriorityToClassificationMigration,
  AddSpaceSubPriorityToClassificationMigration,
  FacilityMeasurementUnitMainNodesMigration,
  FacilityMeasurementUnitSubNodesMigration,
  PhonenumberpropertyForSpacetypeMigration
]; 