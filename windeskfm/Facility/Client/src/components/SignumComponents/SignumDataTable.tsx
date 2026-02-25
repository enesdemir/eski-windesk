import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumTableOverlayPanel } from "./SignumTableOverlayPanel";

export const SignumDataTable = React.forwardRef((props: any, ref: React.LegacyRef<any>) => {
  const { t } = useTranslation(["common"]);

  const [selectedItem, setSelectedItem] = useState<any>(null);

  const columnShown = () => {
    return (
      <React.Fragment>
        {props?.isMoreColumnShow === false ? null : (
          <Button
            icon="pi pi-ellipsis-v"
            className="ml-6 p-button-rounded p-button-secondary p-button-text"
            onClick={props?.handleColumnSelect}
          />
        )}
      </React.Fragment>
    );
  };

  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    const additionalActions = props.additionalActions ? props.additionalActions(rowData) : [];
    const items: MenuItem[] = [
      props?.handleGroupShow && {
        label: t("List Groups"),
        command: () => {
          props?.handleGroupShow(selectedItem);
        },
      },
      props?.handleAddUsers && {
        label: t("List Users"),
        command: () => {
          props?.handleAddUsers(selectedItem);
        },
      },
      props?.handleEdit && {
        label: t("Edit"),
        command: () => {
          props?.handleEdit ? props?.handleEdit(selectedItem) : console.log("add handleEdit");
        },
      },
      props?.handleDetails && {
        label: t("Show Details"),
        command: () => {
          props?.handleDetails(selectedItem);
        },
      },
      props?.handleAssetCompHistory && {
        label: t("History"),
        command: () => {
          props?.handleAssetCompHistory(selectedItem);
        },
      },
      props?.handleSlaCalendarDays && {
        label: t("Working Days"),
        command: () => {
          props?.handleSlaCalendarDays(selectedItem);
        },
      },
      props?.handleDelete !== undefined &&
        (!props?.isDeleteDeActiveByStatus || rowData.status === "New") && {
          // todo check this section's conditional rendering
          label: t("Delete"),
          command: () => {
            props?.handleDelete ? props?.handleDelete(selectedItem) : console.log("add handleDelete");
          },
          disabled: rowData?.status && props?.canDeleteBeDisabled ? (rowData?.status === "Sent" ? true : false) : false,
        },
      rowData.status === props?.activeStatusLabel &&
        props?.handleCancel !== undefined && {
          label: t("Cancel"),
          command: () => {
            props?.handleCancel ? props?.handleCancel(selectedItem) : console.log("add handleCancel");
          },
          disabled: rowData.status !== props?.activeStatusLabel,
        },
      props?.handleClone && {
        label: t("Clone"),
        command: () => {
          props?.handleClone ? props?.handleClone(selectedItem) : console.log("add handleClone");
        },
        disabled: rowData.status !== props?.activeStatusLabel,
      },
      props?.handleAddSpareToWareHouse && {
        label: t("Add Spare To Warehouse"),
        command: () => {
          props?.handleAddSpareToWareHouse
            ? props?.handleAddSpareToWareHouse(selectedItem)
            : console.log("Add Spare To Warehouse");
        },
        disabled: rowData.status !== props?.activeStatusLabel,
      },
      props?.handleAddResourceToWareHouse && {
        label: t("Add Resource To Warehouse"),
        command: () => {
          props?.handleAddResourceToWareHouse
            ? props?.handleAddResourceToWareHouse(selectedItem)
            : console.log("Add Resource To Warehouse");
        },
        disabled: rowData.status !== props?.activeStatusLabel,
      },

      props?.handleViewWarehouseDetail && {
        label: t("View Warehouse Detail"),
        command: () => {
          props?.handleViewWarehouseDetail
            ? props?.handleViewWarehouseDetail(selectedItem)
            : console.log("View Warehouse Detail");
        },
        disabled: rowData.status !== props?.activeStatusLabel,
      },

      ...additionalActions,
    ].filter(Boolean);

    return (
      <React.Fragment>
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={(rowData: any) => {
            setSelectedItem(rowData);
          }}
          menuItems={items}
        ></SignumTableOverlayPanel>
      </React.Fragment>
    );
  };

  return (
    <DataTable
      value={props?.value}
      ref={ref}
      dataKey="id"
      paginator={props?.paginator === false ? false : true}
      onPage={props?.onPage}
      onSort={props?.onSort}
      first={props?.first}
      rows={props?.rows}
      responsiveLayout="scroll"
      paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
      currentPageReportTemplate={props?.currentPageReportTemplate || ""}
      rowsPerPageOptions={props?.rowsPerPageOptions || [10, 25, 50]}
      lazy
      header={""}
      emptyMessage={props?.emptyMessage ? props?.emptyMessage : t("items not found")}
      filterDisplay="menu"
      showGridlines
      selectionMode={props?.selectionMode || undefined}
      metaKeySelection={props?.metaKeySelection || undefined}
      totalRecords={props?.totalRecords}
      loading={props?.loading}
      sortField={props?.sortField}
      sortOrder={props?.sortOrder}
      selection={props?.selection}
      onSelectionChange={props?.onSelectionChange}
      isDataSelectable={props?.isDataSelectable || null}
      rowClassName={props?.rowClassName || undefined}
      size={props?.size || "normal"}
    >
      {props?.children}
      {props?.isActionBodyTemplatePassive ? null : (
        <Column
          body={actionBodyTemplate}
          bodyStyle={{ textAlign: "center", overflow: "visible" }}
          exportable={false}
          style={{ width: "12rem" }}
          filter={false}
          header={columnShown}
        />
      )}
    </DataTable>
  );
});

const SignumColumn = (field: string, header: string, filterField: string, props?: any) => {
  const { t } = useTranslation(["common"]);

  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };

  return (
    <Column
      field={field}
      header={header}
      filterField={filterField}
      sortable={props?.sortable ? props?.sortable : false}
      filter={props?.isFilter === false ? props?.isFilter : true}
      showAddButton={false}
      showFilterOperator={false}
      filterPlaceholder={t("Search")}
      filterApply={filterApplyTemplate}
      filterClear={filterClearTemplate}
      filterMatchModeOptions={props?.filterMatchModeOptions || undefined}
      onFilterApplyClick={props?.onFilterApplyClick || undefined}
      onFilterClear={props?.onFilterClear || undefined}
      key={props?.key || null || undefined}
      body={props?.body || undefined}
      bodyStyle={props?.bodyStyle || undefined}
      style={props?.style || undefined}
      filterElement={props?.filterElement || undefined}
      dataType={props?.dataType || undefined}
    />
  );
};
const SignumColumnComponent = (props?: any) => {
  const { t } = useTranslation(["common"]);
  const { field, header, filterField } = props;
  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };
  return (
    <Column
      field={field}
      header={header}
      filterField={filterField}
      sortable={props?.sortable ? props?.sortable : false}
      filter={props?.isFilter === false ? props?.isFilter : true}
      showAddButton={false}
      showFilterOperator={false}
      filterPlaceholder={t("Search")}
      filterApply={filterApplyTemplate}
      filterClear={filterClearTemplate}
      filterMatchModeOptions={props?.filterMatchModeOptions || undefined}
      onFilterApplyClick={props?.onFilterApplyClick || undefined}
      onFilterClear={props?.onFilterClear || undefined}
      key={props?.key || null || undefined}
      body={props?.body || undefined}
      bodyStyle={props?.bodyStyle || undefined}
      style={props?.style || undefined}
    />
  );
};

export { SignumColumn, SignumColumnComponent };
