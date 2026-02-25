import { FilterMatchMode } from "primereact/api";
import { Column } from "primereact/column";
import { confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import { useDeleteCheckItemMutation } from "@/graphql/mutations/workorder/checkItem.mutations.hooks";
import { useDeleteCheckListCheckItemRelationMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import { useCheckItemsQuery } from "@/graphql/queries/workorder/checklist.queries.general.hooks";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import CheckItemForm from "../forms/CheckItemForm";
import { CheckItemOrderDialog } from "./CheckItemOrderDialog";
import { useAppSelector } from "@/app/hook";

interface ICheckItem {
  createdAt: string;
  description: string;
  documentRequired: boolean;
  id: number;
  inputType: string;
  isActive: boolean;
  isRequired: boolean;
  key: string;
  labels: string[];
  name: string;
  photoRequired: boolean;
  tag: string[];
  updateKey?: string;
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  submitted: boolean;
  setSubmitted: any;
  checkListRefetch: () => void;
  newItems: any;
  setNewItems: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateChecklist: any;
  checkItemOrderArray: String[];
  setCheckItemOrderArray: React.Dispatch<React.SetStateAction<String[]>>;
  addCheckListDia: boolean;
  editCheckListDia: boolean;
}
//Check Item Table
export const CheckItemTable = forwardRef(
  (
    {
      submitted,
      setSubmitted,
      checkListRefetch,
      newItems,
      setNewItems,
      selectedUpdateChecklist,
      checkItemOrderArray,
      setCheckItemOrderArray,
      addCheckListDia,
      editCheckListDia,
    }: Params,
    ref: React.Ref<any>,
  ) => {
    let emptyCheckItem = {
      id: "",
      name: "",
      description: "",
      inputType: "",
      isRequired: false,
      documentRequired: false,
      photoRequired: false,
      tag: [],
    };

    const { t } = useTranslation(["common"]);
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["name"],
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const columns = [{ field: "serialNo", header: t("Serial No") }];
    const [searchKey, setSearchKey] = useState("");
    const [addDiaCheckItemForm, setAddDiaCheckItemForm] = useState<boolean>(false);
    const [editDiaCheckItemForm, setEditDiaCheckItemForm] = useState<boolean>(false);
    const { toast } = useToast();
    const [checkItem, setCheckItem] = useState(emptyCheckItem);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedDataIDs, setSelectedDataIDs] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [delAllDia, setDelAllDia] = useState<boolean>(false);
    const [deleteButton, setDeleteButton] = useState<boolean>(false);
    const [selectedUpdateCheckItem, setSelectedUpdateCheckItem] = useState<ICheckItem>();
    const [showOrderDialog, setShowOrderDialog] = useState<boolean>(false);
    const auth = useAppSelector((state) => state.auth);
    // const [savedCheckItemOrderArray, setSavedCheckItemOrderArray] = useState<String[]>([]);
    // checkıtem edit form
    const [orderedCheckItems, setOrderedCheckItems] = useState<any>([]);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    const {
      data: checkItemData,
      loading: checkItemLoading,
      error: checkItemError,
      refetch: checkItemRefetch,
    } = useCheckItemsQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        where: {
          id: +selectedUpdateChecklist?.id,
          isDeleted: false,
          isActive: true,
        },
        includesOfCheckItemsWhere2: {
          isDeleted: false,
          isActive: true,
        },
        checkListMainsWhere2: {
          realm: auth?.auth?.realm,
        },
      },
    });

    const [
      deleteCheckListCheckItemRelationMutation,
      { loading: deleteCheckListCheckItemRelationLoading, error: deleteCheckListCheckItemRelationError },
    ] = useDeleteCheckListCheckItemRelationMutation();

    const [
      deleteCheckItemMutation,
      { data: deleteCheckItemData, loading: deleteCheckItemLOading, error: deleteCheckItemError },
    ] = useDeleteCheckItemMutation({
      variables: {
        deleteCheckItemInput: {
          id: "",
        },
      },
    });

    useEffect(() => {
      checkItemRefetch();
    }, []);

    useEffect(() => {
      if (selectedDataIDs.length > 1) {
        setDeleteButton(true);
      } else {
        setDeleteButton(false);
      }
    }, [selectedDataIDs]);

    useEffect(() => {
      setSelectedData(null);
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    useEffect(() => {
      let orderedCheckItemsTemp = [];
      if (orderedCheckItems && orderedCheckItems.length > 0) {
        for (let i = 0; i < orderedCheckItems.length; i++) {
          orderedCheckItemsTemp.push(orderedCheckItems[i]?.sortUUID);
        }
        setCheckItemOrderArray(orderedCheckItemsTemp);
      }
    }, [orderedCheckItems]);

    useEffect(() => {
      if (checkItemData) {
        setOrderedCheckItems([...savedChekItemData(checkItemData), ...newItems]);
      }
    }, [checkItemData, searchKey, newItems]);

    useEffect(() => {}, [orderedCheckItems]);

    const savedChekItemData = (res: any) => {
      if (!res?.checkListMains?.[0]?.parentOfCheckList?.[0]?.includesOfCheckItems?.length) return [];
      let checkItems: any = [];
      res.checkListMains.map((checkList: any) => {
        checkList.parentOfCheckList.map((parent: any) => {
          parent?.includesOfCheckItems?.map((item: any) => {
            checkItems.push({
              ...item,
              // sortUUID: uuidv4(), //note saved items already have uuid after this (check item sort) implementation
            });
          });
        });
      });

      let arrayOfIds = checkItemData?.checkListMains?.[0]?.parentOfCheckList?.[0]?.checkItemOrder || [];
      const sortedArray = checkItems.sort(
        (a: any, b: any) => arrayOfIds.indexOf(a.sortUUID) - arrayOfIds.indexOf(b.sortUUID),
      );

      return sortedArray;
    };

    let memorizedCheklistData = useMemo(
      () => [...savedChekItemData(checkItemData), ...newItems],
      [checkItemData, searchKey, newItems],
    );

    const handleEdit = (rowData: ICheckItem) => {
      setSelectedUpdateCheckItem(rowData);
      setEditDiaCheckItemForm(true);
    };

    const handleDelete = (rowData: ICheckItem) => {
      if (rowData?.id) {
        const accept = () => {
          let params = [
            {
              id: rowData.id.toString(),
              labels: ["CheckItem"],
            },
          ];

          let deleteItems: any = {};

          deleteItems = {
            deleteCheckItemRelationInput: {
              id: selectedUpdateChecklist.id.toString(),
              labels: selectedUpdateChecklist.labels,
              checkItems: params,
            },
          };

          deleteCheckListCheckItemRelationMutation({ variables: deleteItems })
            .then((res) => {
              //////////////////////////////////////////////////////
              let deleteItem = {
                deleteCheckItemInput: {
                  id: rowData?.id?.toString(),
                },
              };
              deleteCheckItemMutation({ variables: deleteItem }) //todo check if this is correct after pull
                .then((res) => {
                  checkItemRefetch();
                  if (res?.errors) {
                    throw res.errors;
                  }
                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Check Item Deleted"),
                    life: 3000,
                  });
                })
                .catch((error: any) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: error.response ? error.response.data.message : error.message,
                  });
                });

              //////////////////////////////////////////////////////
              if (res?.errors) {
                throw res.errors;
              }
              // toast?.current?.show({
              //   severity: "success",
              //   summary: t("Successful"),
              //   detail: t("Check Item Deleted"),
              //   life: 3000,
              // });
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
          message: t("Are you sure you want to delete this check item?"),
          header: t("Confirm"),
          icon: "pi pi-exclamation-triangle",
          accept,
        });
      }
      if (rowData?.updateKey) {
        let tempNewItems = newItems.filter((item: ICheckItem) => item.updateKey !== rowData.updateKey);
        setNewItems(tempNewItems);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check Item Deleted"),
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

    const tagTemplate = (rowData: ICheckItem) => {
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
          filterMatchModeOptions={matchModes}
          showFilterOperator={false}
          filterPlaceholder={t("Search")}
          showAddButton={false}
          body={col.field === "tag" ? tagTemplate : null}
        />
      );
    });

    const deleteMultipleComponents = async () => {
      await ComponentService.multipleDelete(selectedDataIDs)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Selected Components Deleted"),
            life: 3000,
          });
          setDelAllDia(false);
          setCheckItem(emptyCheckItem);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setDelAllDia(false);
          setCheckItem(emptyCheckItem);
        });
      setSelectedDataIDs([]);
      setSelectedData(null);
    };

    const countTemplate = () => {
      const counts = t("Showing {first} to {last} of {totalRecords} records");
      return checkItemLoading === true ? "Loading..." : counts;
    };

    const inputTypeColumnBody = (rowData: ICheckItem) => {
      return (
        <>
          {rowData?.inputType === "BOOLYES" ? <span>{t("Yes/No")}</span> : null}
          {rowData?.inputType === "DATE" ? <span>{t("Date")}</span> : null}
          {rowData?.inputType === "TEXT" ? <span>{t("Text")}</span> : null}
          {rowData?.inputType === "NUMBER" ? <span>{t("Number")}</span> : null}
        </>
      );
    };

    const responseColumnBody = (rowData: ICheckItem) => {
      return (
        <>
          {rowData?.isRequired === true ? <span>{t("Yes")}</span> : null}
          {rowData?.isRequired === false ? <span>{t("No")}</span> : null}
        </>
      );
    };

    const photoColumnBody = (rowData: ICheckItem) => {
      return (
        <>
          {rowData?.photoRequired === true ? <span>{t("Yes")}</span> : null}
          {rowData?.photoRequired === false ? <span>{t("No")}</span> : null}
        </>
      );
    };

    const documentColumnBody = (rowData: ICheckItem) => {
      return (
        <>
          {rowData?.documentRequired === true ? <span>{t("Yes")}</span> : null}
          {rowData?.documentRequired === false ? <span>{t("No")}</span> : null}
        </>
      );
    };

    return (
      <>
        <SignumToolbar handleAdd={() => setAddDiaCheckItemForm(true)} />
        <div className="grid crud-demo" id="ComponentGrid">
          <div className="col-12" id="ComponentColumn">
            <div className="" id="ComponentCard">
              <SignumDataTable
                value={orderedCheckItems}
                rows={lazyParams.rows}
                loading={checkItemLoading}
                ref={dtRef}
                onSort={onSort}
                onPage={onPage}
                first={lazyParams.first}
                totalRecords={
                  selectedUpdateChecklist !== null
                    ? checkItemData?.checkListMains[0]?.parentOfCheckList[0]?.includesOfCheckItemsAggregate?.count +
                      newItems.length
                    : newItems.length
                }
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                selection={selectedData}
                onSelectionChange={(e: any) => {
                  setSelectedData(e.value);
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

                {SignumColumn("description", t("Description"), "description", {
                  isFilter: false,
                  sortable: false,
                })}

                {SignumColumn("inputType", t("Item Type"), "inputType", {
                  isFilter: false,
                  sortable: false,
                  body: inputTypeColumnBody,
                })}

                {SignumColumn("isRequired", t("Response Mandatory"), "isRequired", {
                  isFilter: false,
                  sortable: false,
                  body: responseColumnBody,
                })}

                {SignumColumn("photoRequired", t("Photo Mandatory"), "photoRequired", {
                  isFilter: false,
                  sortable: false,
                  body: photoColumnBody,
                })}

                {SignumColumn("documentRequired", t("Document Mandatory"), "documentRequired", {
                  isFilter: false,
                  sortable: false,
                  body: documentColumnBody,
                })}

                {columnComponents}
              </SignumDataTable>
              <p
                onClick={() => setShowOrderDialog(true)}
                className="text-blue-400 text-right"
                style={{ cursor: "pointer" }}
              >
                {t("Reorder Check Items")}
              </p>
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
              itemName={checkItem?.name}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              handleDeleteMultipleItems={deleteMultipleComponents}
              loading={checkItemLoading}
            />

            {(addDiaCheckItemForm === true || editDiaCheckItemForm === true) && (
              <CheckItemForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                addDiaCheckItemForm={addDiaCheckItemForm}
                setAddDiaCheckItemForm={setAddDiaCheckItemForm}
                editDiaCheckItemForm={editDiaCheckItemForm}
                setEditDiaCheckItemForm={setEditDiaCheckItemForm}
                checkListRefetch={checkListRefetch}
                newItems={newItems}
                setNewItems={setNewItems}
                selectedUpdateCheckItem={selectedUpdateCheckItem}
                checkItemRefetch={checkItemRefetch}
              />
            )}

            <CheckItemOrderDialog
              showOrderDialog={showOrderDialog}
              setShowOrderDialog={setShowOrderDialog}
              checkItemsData={orderedCheckItems}
              setCheckItemsData={setOrderedCheckItems}
            />
          </div>
        </div>
      </>
    );
  },
);
