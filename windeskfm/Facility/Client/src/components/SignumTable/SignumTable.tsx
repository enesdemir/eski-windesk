import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column, ColumnFilterApplyTemplateOptions, ColumnFilterClearTemplateOptions } from "primereact/column";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect, MultiSelectChangeEvent } from "primereact/multiselect";
import { Dialog } from "primereact/dialog";
import { useTranslation } from "react-i18next";

import { IColumn, ILazyParams, ITableProps } from "../../interfaces/signumTable";
import { SignumGeneralSearch } from "../SignumComponents/SignumGeneralSearch";
import { actionColumnTemplate } from "./SignumActionColumn";

type RegisterTableProps = {
  registerTable: {
    columns?: IColumn[];
    memoizedData: any;
    lazyParams?: ILazyParams;
    setLazyParams: React.Dispatch<React.SetStateAction<ILazyParams>>;
    loading?: boolean;
    error?: any;
    refetch?: () => void;
    tableProps?: ITableProps;
    budgetTable?: boolean;
    tiredMenuTemplate?: React.ReactNode;
  };
};

export default ({ registerTable, budgetTable, tiredMenuTemplate }: RegisterTableProps & { tiredMenuTemplate?: React.ReactNode; budgetTable?: boolean }) => {
  const { columns, memoizedData, lazyParams, setLazyParams, loading, error, refetch, tableProps } = registerTable;

  const { t } = useTranslation(["common"]);
  const [visible, setVisible] = useState(false);
  const [allFilterOptions, setAllFilterOptions] = useState<any>([]);
  const [moreColumnDia, setMoreColumnDia] = useState<boolean>(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>([]);
  const [visibleColumns, setVisibleColumns] = useState<IColumn[]>(columns || []);

  const matchModesText = [
    { label: t("Starts With"), value: "STARTS_WITH" },
    { label: t("Ends With"), value: "ENDS_WITH" },
    { label: t("Contains"), value: "CONTAINS" },
  ];

  const matchModesDate = [
    { label: t("Equals"), value: "" },
    { label: t("Before Date"), value: "LT" },
    { label: t("After Date"), value: "GT" },
  ];

  const matchModesMultiple = [{ label: t("Equals"), value: "IN" }];

  useEffect(() => {
    const options = columns?.reduce(
      (acc, { field, filterOptions }) => {
        if (filterOptions) {
          acc[field] = filterOptions;
        }
        return acc;
      },
      {} as { [key: string]: any },
    );
    setAllFilterOptions(options);

    if (columns?.length ?? 0 > 0) {
      let vColumns = columns?.filter((col) => !col.moreColumn);
      setVisibleColumns([...(vColumns ?? []), ...(selectedColumns ?? [])]);
    }
  }, [columns]);

  const onPage = (event: any) => {
    const newFilters: { [key: string]: any } = {};

    for (const key in event?.filters) {
      const filter = event?.filters[key];
      if (filter.constraints[0].value !== null) {
        newFilters[key] = {
          searchField: key,
          searchValue: filter.constraints[0].value,
          searchType: filter.constraints[0].matchMode,
        };
      }
    }

    setLazyParams &&
      setLazyParams((prev: any) => ({
        ...prev,
        filters: {
          ...prev.filters,
          ...newFilters,
        },
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

  const onSort = (event: any) => {
    const newFilters: { [key: string]: any } = {};

    for (const key in event?.filters) {
      const filter = event?.filters[key];
      if (filter.constraints[0].value !== null) {
        newFilters[key] = {
          searchField: key,
          searchValue: filter.constraints[0].value,
          searchType: filter.constraints[0].matchMode,
        };
      }
    }

    setLazyParams &&
      setLazyParams((prev: any) => ({
        ...prev,
        filters: {
          ...prev.filters,
          ...newFilters,
        },
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return loading === true ? "Loading..." : counts;
  };

  const filterApplyTemplate = (options: ColumnFilterApplyTemplateOptions) => {
    return (
      <Button
        id="ApplyBtn"
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: ColumnFilterClearTemplateOptions) => {
    return (
      <Button
        id="ClearBtn"
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const onFilterApplyClick = (e: any) => {
    setLazyParams &&
      setLazyParams((prev: ILazyParams) => {
        const field = e?.field;
        const searchType = e?.constraints?.constraints?.[0]?.matchMode;
        const searchValue = e?.constraints?.constraints?.[0]?.value ?? "";
        return {
          ...prev,
          filters: {
            ...prev?.filters,
            [field]: {
              searchField: field,
              searchValue: searchType == "CONTAINS" ? `(?i).*${escapeRegExp(searchValue)}.*` : searchValue,
              searchType: searchType == "CONTAINS" ? "MATCHES" : searchType,
            },
          },
        };
      });
  };

  const onFilterClear = async ({ field }: any) => {
    setLazyParams &&
      setLazyParams((prev: any) => {
        const newFilters = { ...prev.filters };
        delete newFilters[field];
        return {
          ...prev,
          filters: newFilters,
        };
      });
  };

  const onFilterClearGeneral = async () => {
    setLazyParams &&
      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: "createdAt",
        sortOrder: 1,
        filters: {
          searchField: "",
          searchValue: "",
          searchType: "",
          searchValueGlobal: "",
        },
      });
  };

  const dateFilterTemplate = (options: any) => {
    return (
      <Calendar
        value={options.value}
        onChange={(e) => options.filterCallback(e.value, options.index)}
        dateFormat="dd/mm/yy"
        placeholder="dd/mm/yyyy"
        mask="99/99/9999"
      />
    );
  };

  const multipleFilterTemplate = (options: any) => {
    options.filterModel.matchMode = "IN";
    return (
      <MultiSelect
        value={options.value}
        options={allFilterOptions[options?.field]}
        onChange={(e) => options.filterCallback(e.value)}
        optionLabel="label"
        placeholder={t("Select")}
        className="p-column-filter"
      />
    );
  };

  const singleFilterTemplate = (options: any) => {
    options.filterModel.matchMode = "IN";
    return (
      <Dropdown
        value={options.value}
        options={allFilterOptions[options?.field]}
        onChange={(e) => options.filterCallback(e.value, options.index)}
        optionLabel="label"
        placeholder={t("Select One")}
        className="p-column-filter"
        showClear
      />
    );
  };

  const onColumnToggle = (event: MultiSelectChangeEvent) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns?.filter((col) =>
      selectedColumns.some((sCol: any) => sCol.field === col.field),
    );

    let vColumns = columns?.filter((col) => !col.moreColumn);

    setVisibleColumns([...(vColumns ?? []), ...(orderedSelectedColumns ?? [])]);
    setSelectedColumns(selectedColumns);
  };

  const moreColumnButton = () => {
    return (
      <>
        <Button
          icon="pi pi-ellipsis-v"
          className="ml-6 p-button-rounded p-button-secondary p-button-text"
          onClick={() => setMoreColumnDia(true)}
        />
      </>
    );
  };

  return (
    <>
      {tableProps?.isGeneralSearch === true && (
        <SignumGeneralSearch
          handleReset={onFilterClearGeneral}
          visible={visible}
          setVisible={setVisible}
          lazyParams={lazyParams}
          setLazyParams={setLazyParams}
          budgetTable={budgetTable}
          tiredMenuTemplate={tiredMenuTemplate}
        />
      )}

      <DataTable
        value={tableProps?.value ? tableProps?.value : memoizedData?.data}
        lazy={tableProps?.lazy ? tableProps?.lazy : false}
        paginator={tableProps?.paginator === true ? true : false}
        rows={lazyParams?.rows}
        first={lazyParams?.first}
        totalRecords={tableProps?.totalRecords ? tableProps?.totalRecords : memoizedData?.totalCount}
        onPage={onPage}
        currentPageReportTemplate={countTemplate()}
        paginatorTemplate={
          tableProps?.cursorPagination === true
            ? "CurrentPageReport PrevPageLink NextPageLink RowsPerPageDropdown"
            : "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        }
        loading={tableProps?.loading || loading}
        onSort={onSort}
        sortOrder={lazyParams?.sortOrder === 1 ? 1 : -1}
        sortField={lazyParams?.sortField}
        removableSort={tableProps?.removableSort ? tableProps?.removableSort : false}
        showGridlines={tableProps?.showGridlines !== undefined ? tableProps.showGridlines : true}
        rowsPerPageOptions={tableProps?.rowsPerPageOptions || [10, 25, 50,100]}
        selectionMode={tableProps?.selectionMode ? tableProps?.selectionMode : null}
        selection={tableProps?.selection || null}
        onSelectionChange={tableProps?.onSelectionChange || undefined}
        metaKeySelection={tableProps?.metaKeySelection === false ? tableProps?.metaKeySelection : true}
        emptyMessage={tableProps?.emptyMessage ? tableProps.emptyMessage : t("items not found")}
        isDataSelectable={tableProps?.isDataSelectable || undefined}
        rowClassName={tableProps?.rowClassName || undefined}
        // filterDisplay="row"
        // dataKey="id"
        // onFilter={onFilter}
        // filters={lazyState.filters}
        // tableStyle={{ minWidth: "75rem" }}
        // selection={selectedCustomers}
        // onSelectionChange={onSelectionChange}
        // selectAll={selectAll}
        // onSelectAllChange={onSelectAllChange}
      >
        {tableProps?.selectionMode === "checkbox" && (
          <Column selectionMode="multiple" headerStyle={{ width: "3rem" ,}}></Column>
        )}
        {visibleColumns.map(({ field, header, sortable, filter, filterType, style, align, template }) => {
          return (
            <Column
              key={field}
              field={field}
              header={t(header)}
              sortable={sortable === true ? true : false}
              filter={filter === true ? true : false}
              filterMatchModeOptions={
                filterType === "text"
                  ? matchModesText
                  : filterType === "date"
                    ? matchModesDate
                    : filterType === "multiple"
                      ? matchModesMultiple
                      : []
              }
              showFilterMatchModes={filterType === "text" || filterType === "date" ? true : false}
              filterApply={filterApplyTemplate}
              filterClear={lazyParams?.filters?.[field]?.searchValue !== undefined ? filterClearTemplate : undefined}
              showClearButton={lazyParams?.filters?.[field]?.searchValue !== undefined ? true : false}
              showAddButton={false} // Hide Add Rule Button
              showFilterOperator={false} // Match All, Match Any
              filterPlaceholder={t("Search")}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={() => onFilterClear({ field })}
              filterElement={
                filterType === "date"
                  ? dateFilterTemplate
                  : filterType === "multiple"
                    ? multipleFilterTemplate
                    : filterType === "single"
                      ? singleFilterTemplate
                      : undefined
              }
              body={template || undefined}
              filterMatchMode={lazyParams?.filters?.[field]?.searchType || "CONTAINS"}
              style={style}
              align={align}
            />
          );
        })}
        {tableProps?.actionColumns?.show === true ? (
          <Column
            // body={actionColumnTemplate(registerTable.tableProps || {})}
            body={(rowData: any) => actionColumnTemplate(rowData, registerTable.tableProps || {})}
            bodyStyle={{ textAlign: "center", overflow: "visible" }}
            exportable={false}
            style={{ width: "10%" }}
            filter={false}
            header={tableProps?.moreColumn ? moreColumnButton : undefined}
          />
        ) : null}
      </DataTable>
      <Dialog
        id="MoreColumnsDialog"
        header={t("More Columns")}
        visible={moreColumnDia}
        style={{ width: "40vw" }}
        onHide={() => {
          setMoreColumnDia(false);
        }}
        blockScroll
      >
        <MultiSelect
          id="HeaderMultiSelect"
          value={selectedColumns}
          options={columns?.filter((col) => col.moreColumn).map((col) => ({ ...col, header: t(col.header) })) || []}
          optionLabel="header"
          onChange={onColumnToggle}
          placeholder={t("Select Column")}
          style={{ width: "100%" }}
        />
      </Dialog>
    </>
  );
};
