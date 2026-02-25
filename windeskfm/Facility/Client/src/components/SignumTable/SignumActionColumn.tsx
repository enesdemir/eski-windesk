import React, { useRef, useState } from "react";
import { MenuItem } from "primereact/menuitem";
import { useTranslation } from "react-i18next";

import { SignumTableOverlayPanel } from "@components/SignumComponents/SignumTableOverlayPanel";
import { ITableProps } from "@/interfaces/signumTable";

export const actionColumnTemplate = (rowData: any, tableProps: ITableProps) => {
  const { t } = useTranslation(["common"]);
  const op = useRef<any>(null);

  const items: MenuItem[] = [
    tableProps?.actionColumns?.handleWorkspaceGroupUsers && {
      label: t("List Users"),
      command: () => {
        tableProps?.actionColumns?.handleWorkspaceGroupUsers(rowData);
      },
    },
    tableProps?.actionColumns?.handleUserGroups && {
      label: t("List Groups"),
      command: () => {
        tableProps?.actionColumns?.handleUserGroups(rowData);
      },
    },
    tableProps?.actionColumns?.handleViewWarehouseDetail && {
      label: t("Detail"),
      command: () => {
        tableProps?.actionColumns?.handleViewWarehouseDetail(rowData);
      },
    },
    tableProps?.actionColumns?.handleEdit && {
      label: t("Edit"),
      command: () => {
        tableProps?.actionColumns?.handleEdit(rowData);
      },
    },
    tableProps?.actionColumns?.handleShowUpdateRolesDialog && {
      label: t("Update Roles"),
      command: () => {
        tableProps?.actionColumns?.handleShowUpdateRolesDialog(rowData);
      },
    },
    tableProps?.actionColumns?.handleDelete && {
      label: t("Delete"),
      command: () => {
        tableProps?.actionColumns?.handleDelete(rowData);
      },
    },
    tableProps?.actionColumns?.handleUpdatePassword && {
      label: t("Update Password"),
      command: () => {
        tableProps?.actionColumns?.handleUpdatePassword(rowData);
      },
    },
    tableProps?.actionColumns?.handleOperation && {
      label: t("Operation"),
      command: () => {
        tableProps?.actionColumns?.handleOperation(rowData);
      },
    },
    tableProps?.actionColumns?.removeFromGroup && {
      label: t("Remove from this group"),
      command: () => {
        tableProps?.actionColumns?.removeFromGroup(rowData);
      },
    },
    tableProps?.actionColumns?.handleUpdateRoles && {
      label: t("User Roles"),
      command: () => {
        tableProps?.actionColumns?.handleUpdateRoles(rowData);
      },
    },
    tableProps?.actionColumns?.setAsGroupAdmin &&
      rowData.isGroupAdmin === false && {
        label: t("Set user as admin for group"),
        command: () => {
          tableProps?.actionColumns?.setAsGroupAdmin(rowData);
        },
      },
    tableProps?.actionColumns?.cancelGroupAdmin &&
      rowData.isGroupAdmin === true && {
        label: t("Cancel user's admin role for group"),
        command: () => {
          tableProps?.actionColumns?.cancelGroupAdmin(rowData);
        },
      },
    tableProps?.actionColumns?.handleAccrue && {
      label: t("Accrue"),
      command: () => {
        tableProps?.actionColumns?.handleAccrue(rowData);
      },
    },
    tableProps?.actionColumns?.handleExport && {
      label: t("Export as PDF"),
      command: () => {
        tableProps?.actionColumns?.handleExport(rowData);
      },
    },
    // ID Card activate/deactivate:
    // Show "Deactivate" for active cards, and "Activate" for inactive cards if feature flag is enabled.
    tableProps?.actionColumns?.handleToggleCardActive &&
      rowData.isActive && {
        label: t("Deactivate"),
        command: () => {
          tableProps?.actionColumns?.handleToggleCardActive(rowData);
        },
      },
    tableProps?.actionColumns?.handleToggleCardActive &&
      !rowData.isActive &&
      tableProps?.actionColumns?.canReactivateCards && {
        label: t("Activate"),
        command: () => {
          tableProps?.actionColumns?.handleToggleCardActive(rowData);
        },
      },
    tableProps?.actionColumns?.handleManageCards && {
      label: t("Print Card"),
      command: () => {
        tableProps?.actionColumns?.handleManageCards(rowData);
      },
    },
    tableProps?.actionColumns?.handleView && {
      label: t("View"),
      command: () => {
        tableProps?.actionColumns?.handleView(rowData);
      },
    },
    tableProps?.actionColumns?.handleDeliveryReceiptCreatePDF && {
      label: t("Create Delivery Receipt"),
      command: () => {
        tableProps?.actionColumns?.handleDeliveryReceiptCreatePDF(rowData);
      },
    },
  ].filter(Boolean) as MenuItem[];

  return (
    <>
      <SignumTableOverlayPanel
        op={op}
        rowData={rowData}
        onClick={(rowData: any) => {
          tableProps?.actionColumns?.setSelectedItem(rowData);
        }}
        menuItems={items}
      ></SignumTableOverlayPanel>
    </>
  );
};
