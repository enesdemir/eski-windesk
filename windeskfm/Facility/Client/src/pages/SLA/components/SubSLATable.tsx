import { FilterMatchMode } from "primereact/api";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import { useUpdateSubSlaMutation } from "@/graphql/mutations/workorder/sla.mutation.hooks";
import { useSubSlasQuery } from "@/graphql/queries/workorder/sla.queries.general.hooks";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import SubSLAForm from "../forms/SubSLAForm";
import { SubSlasQuery } from "@/graphql/types/workorder.generalTypes";

interface ISubSLA {
  createdAt: string;
  description: string;
  id: number;
  isActive: boolean;
  key: string;
  labels: string[];
  name: string;
  tag: string[];
  updateKey?: string;
  startState: string;
  endState: string;
  time: string;
  canExtendTime: boolean;
  hasEscalation: boolean;
  escalationTime: string;
  subSlaType?: string;
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  newItems: any;
  setNewItems: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateSLA: any;
}

export const SubSLATable = forwardRef(({ newItems, setNewItems, selectedUpdateSLA }: Params, ref: React.Ref<any>) => {
  let emptySubSLA = {
    id: "",
    name: "",
    startState: "",
    endState: "",
    time: "",
  };

  const { t } = useTranslation(["common"]);
  const [searchKey, setSearchKey] = useState("");
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const columns = [{ field: "serialNo", header: t("Serial No") }];
  const [addDiaSubSLAForm, setAddDiaSubSLAForm] = useState<boolean>(false);
  const [editDiaSubSLAForm, setEditDiaSubSLAForm] = useState<boolean>(false);
  const { toast } = useToast();
  const [subSLA, setSubSLA] = useState(emptySubSLA);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const dtRef = useRef<any>(null);
  const [selectedData, setSelectedData] = useState(null);
  const [selectedDataKeys, setSelectedDataKeys] = useState([]);
  const [selectedDataIDs, setSelectedDataIDs] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  const [selectedUpdateSubSLA, setSelectedUpdateSubSLA] = useState<ISubSLA>();

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  useEffect(() => {
    if (selectedDataIDs.length > 1) {
      setDeleteButton(true);
    } else {
      setDeleteButton(false);
    }
  }, [selectedDataKeys, selectedDataIDs]);

  useEffect(() => {
    setSelectedData(null);
    setSelectedDataKeys([]);
  }, [lazyParams]);

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const {
    data: subSLAData,
    loading: subSLALoading,
    error: subSLAError,
    refetch: subSLARefetch,
  } = useSubSlasQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        id: +selectedUpdateSLA?.id,
        isDeleted: false,
      },
      subSlaWhere2: {
        isDeleted: false,
      },
      subSlaAggregateWhere2: {
        isDeleted: false,
      },
      calendarOfSubSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      startStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      endStateConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const [updateSubSlaMutation, { data: subSLAUpdateData, loading: subSLAUpdateLoading, error: subSLAUpdateError }] =
    useUpdateSubSlaMutation();

  const newSubSLAData = (res: SubSlasQuery) => {
    if (!res?.slas?.[0]?.subSla?.length) return [];

    const transformedData = res.slas[0].subSla.map((subSla) => ({
      name: subSla.name,
      id: subSla.id,
      key: subSla.key,
      startState: {
        id: subSla.startStateConnection.edges[0]?.node?.id,
        name: subSla.startStateConnection.edges[0]?.node?.name,
      },
      endState: {
        id: subSla.endStateConnection.edges[0]?.node?.id,
        name: subSla.endStateConnection.edges[0]?.node?.name,
      },
      calendarOfSubSlaConnection: subSla.calendarOfSubSlaConnection,
      time: subSla.time,
      createdAt: subSla.createdAt,
      canExtendTime: subSla.canExtendTime,
      hasEscalation: subSla.hasEscalation,
      escalationTime: subSla.escalationTime,
      subSlaType: subSla.subSlaType,
      calendarOfSubSla: {
        id: subSla.calendarOfSubSlaConnection.edges[0]?.node?.id,
        name: subSla.calendarOfSubSlaConnection.edges[0]?.node?.name,
      },
    }));

    return transformedData;
  };

  let memorizedSubSLAData = useMemo(
    () => [...newSubSLAData(subSLAData || ({} as SubSlasQuery)), ...newItems],
    [subSLAData, searchKey, newItems],
  );

  useEffect(() => {
    subSLARefetch();
  }, []);

  const handleEdit = (rowData: ISubSLA) => { 
    setSelectedUpdateSubSLA(rowData);
    setEditDiaSubSLAForm(true);
  };

  const handleDelete = (rowData: ISubSLA) => {
    if (rowData?.id) {
      const accept = () => {
        let deleteSubSLA: any = {};
        deleteSubSLA = {
          updateSubSlaInput: [
            {
              id: rowData?.id,
              isDeleted: true,
            },
          ],
        };

        setLoading(true);
        updateSubSlaMutation({ variables: deleteSubSLA })
          .then((res) => {
            setLoading(false);
            subSLARefetch();
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Sub SLA Deleted"),
              life: 3000,
            });
          })
          .catch((error) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: error.response ? error.response.data.message : error.message,
            });
          });
      };
      confirmDialog({
        message: t("Are you sure you want to delete this sub SLA?"),
        header: t("Confirm"),
        icon: "pi pi-exclamation-triangle",
        accept,
      });
    }
    if (rowData?.updateKey) {
      let tempNewItems = newItems.filter((item: ISubSLA) => item.updateKey !== rowData.updateKey);
      setNewItems(tempNewItems);
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Sub SLA Deleted"),
        life: 3000,
      });
    }
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };

  const tagTemplate = (rowData: ISubSLA) => {
    return <span>{rowData.tag.toString()}</span>;
  };

  const columnComponents = selectedColumns?.map((col: any) => {
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        filter
        filterField={col.field}
        sortable={true}
        filterMatchModeOptions={matchModes}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });

  const timeColumnBody = (rowData: ISubSLA) => {
    const [day, hour, minute] = rowData?.time ? rowData?.time.split(":").map(Number) : [0, 0, 0];
    return (
      <>
        {
          <span>
            {day}
            {t("Day")} {hour}
            {t("Hour")} {minute}
            {t("Minute")}
          </span>
        }
      </>
    );
  };

  const deleteMultipleComponents = async () => {
    setLoading(true);
    await ComponentService.multipleDelete(selectedDataIDs)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Selected Components Deleted"),
          life: 3000,
        });
        setLoading(false);
        setDelAllDia(false);
        setSubSLA(emptySubSLA);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
        setDelAllDia(false);
        setSubSLA(emptySubSLA);
      });
    setSelectedDataIDs([]);
    setSelectedData(null);
  };

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? "Loading..." : counts;
  };

  const canExtendTimeBody = (rowData: any) => {
    return (
      <>
        {rowData?.canExtendTime === true ? <span>{t("Yes")}</span> : null}
        {rowData?.canExtendTime === false ? <span>{t("No")}</span> : null}
      </>
    );
  };

  const hasEscalationBody = (rowData: any) => {
    return (
      <>
        {rowData?.hasEscalation === true ? <span>{t("Yes")}</span> : null}
        {rowData?.hasEscalation === false ? <span>{t("No")}</span> : null}
      </>
    );
  };

  const escalationTimeBody = (rowData: ISubSLA) => {
    const [day, hour, minute, second] = rowData?.escalationTime
      ? rowData.escalationTime.split(":").map(Number)
      : [0, 0, 0, 0];
    return (
      <>
        {
          <span>
            {day}
            {t("Day")} {hour}
            {t("Hour")} {minute}
            {t("Minute")} {second}
            {t("Secondtime")}
          </span>
        }
      </>
    );
  };

  return (
    <>
      <SignumToolbar handleAdd={() => setAddDiaSubSLAForm(true)} />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="" id="ComponentCard">
            <SignumDataTable
              value={memorizedSubSLAData}
              rows={lazyParams.rows}
              loading={loading}
              ref={dtRef}
              onSort={onSort}
              onPage={onPage}
              first={lazyParams.first}
              // totalRecords={
              //   selectedUpdateSLA !== null
              //     ? checkItemData?.checkListMains[0]?.parentOfCheckList[0]?.includesOfCheckItemsAggregate?.count +
              //       newItems.length
              //     : newItems.length
              // }
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedDataKeys(e.value.map((item: any) => item.key));
                setSelectedDataIDs(e.value.map((item: any) => item.id));
              }}
              filterMatchModeOptions={matchModes}
              onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              sortable={true}
              handleColumnSelect={() => setColumnShowDia(true)}
              handleDelete={handleDelete}
              handleDeleteAll={() => {
                setDelAllDia(true);
              }}
              handleEdit={handleEdit}
              tagTemplate={tagTemplate}
              isMoreColumnShow={false}
              size="small"
              currentPageReportTemplate={countTemplate()}
              isSelectionBoxPassive={true}
              selectionMode={undefined}
              paginator={false}
            >
              {SignumColumn("name", t("Name"), "name", {
                isFilter: false,
                sortable: false,
              })}

              {SignumColumn("startState.name", t("Start State"), "startState.name", {
                isFilter: false,
                sortable: false,
              })}

              {SignumColumn("endState.name", t("End State"), "endState.name", {
                isFilter: false,
                sortable: false,
              })}

              {SignumColumn("calendarOfSubSla.name", t("SLA Calendar"), "calendarOfSubSla.name", {
                isFilter: false,
                sortable: false,
              })}

              {SignumColumn("time", t("SLA Duration"), "time", {
                isFilter: false,
                sortable: false,
                body: timeColumnBody,
              })}

              {SignumColumn("canExtendTime", t("Extend Time"), "canExtendTime", {
                isFilter: false,
                sortable: false,
                body: canExtendTimeBody,
              })}

              {SignumColumn("hasEscalation", t("Escalation"), "hasEscalation", {
                isFilter: false,
                sortable: false,
                body: hasEscalationBody,
              })}

              {SignumColumn("escalationTime", t("Escalation Duration"), "escalationTime", {
                isFilter: false,
                sortable: false,
                body: escalationTimeBody,
              })}

              {SignumColumn("subSlaType", t("Type"), "subSlaType", {
                isFilter: false,
                sortable: false,
              })}

              {columnComponents}
            </SignumDataTable>
          </div>

          <Dialog
            id="MoreColumnsDialog"
            header={t("More Columns")}
            visible={columnShowDia}
            style={{ width: "35%", height: "20%" }}
            onHide={() => {
              setColumnShowDia(false);
            }}
            blockScroll
          >
            <MultiSelect
              id="HeaderMultiSelect"
              value={selectedColumns}
              options={columns}
              optionLabel="header"
              onChange={onColumnToggle}
              placeholder={t("Select Column")}
              style={{ width: "100%" }}
            />
          </Dialog>

          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            itemName={subSLA?.name}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            handleDeleteMultipleItems={deleteMultipleComponents}
            loading={loading}
          />

          {(addDiaSubSLAForm === true || editDiaSubSLAForm === true) && (
            <SubSLAForm
              addDiaSubSLAForm={addDiaSubSLAForm}
              setAddDiaSubSLAForm={setAddDiaSubSLAForm}
              editDiaSubSLAForm={editDiaSubSLAForm}
              setEditDiaSubSLAForm={setEditDiaSubSLAForm}
              newItems={newItems}
              setNewItems={setNewItems}
              selectedUpdateSLA={selectedUpdateSLA}
              selectedUpdateSubSLA={selectedUpdateSubSLA}
              subSLARefetch={subSLARefetch}
            />
          )}
        </div>
      </div>
    </>
  );
});
