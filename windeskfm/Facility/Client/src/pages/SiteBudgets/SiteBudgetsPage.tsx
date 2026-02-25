import { useRef, useState, useMemo, lazy, useEffect } from "react";
import { WorkspaceDropdown } from "../SitesManagement/components/WorkspaceDropdown";
import { TieredMenu } from "primereact/tieredmenu";
import { MenuItem } from "primereact/menuitem";
import DuesBudgetForm from "./forms/DuesBudgetForm";
import OtherBudgetForm from "./forms/OtherBudgetForm";
import FuelBudgetForm from "./forms/FuelBudgetForm";
import AdvenceInvestmentBudgetForm from "./forms/AdvenceInvestmentBudgetForm";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { IColumn, ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { useTranslation } from "react-i18next";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useBudgetsQuery, useUpdateBudgetsMutation } from "@/graphql/queries/site/getBudgets.queries.general.hooks";
import { Button } from "primereact/button";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import moment from "moment";
import ClassificationsService from "../../services/workorderclassifications";
import { TabView, TabPanel } from "primereact/tabview";
import BudgetDetailTreeAndTable from "../SiteBudgetDetail/components/BudgetDetailTreeAndTable";
import BudgetDetailCards from "../SiteBudgetDetail/components/BudgetDetailCards";
import { SignumDeleteDialog, SignumGeneralDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import { Dialog } from "primereact/dialog";
import { useExpensesQuery } from "@/graphql/queries/site/getExpenses.queries.general.hooks";
import {
  useGenerateAccrualMutation,
  useGenerateAccrualPdfMutation,
} from "@/graphql/mutations/site/accrue.mutation.hooks";
import { ProgressSpinner } from "primereact/progressspinner";
import PDFviewerDialog from "./components/PDFViewer";
import { SiteDropdown } from "../Budget/components/SiteDropdown";
import SiteFormulaBuilder from "../SiteEquation/SiteFormulaBuilder";

const SiteBudgetsPage = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [selectedWorkspace, setSelectedWorkspace] = useState<any>(null);
  const [selectedBudgetUid, setSelectedBudgetUid] = useState<any>(null);
  const [typeData, setTypeData] = useState<any[]>([]);
  const [activeType, setActiveType] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [accrueLoading, setAccrueLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [PDFViewer, setPDFViewer] = useState<boolean>(false);
  const [tabs, setTabs] = useState<Array<{ id: string; title: string; typeNo?: string; isClosable: boolean }>>([
    { id: "list", title: t("Budgets"), isClosable: false },
  ]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const menu = useRef<TieredMenu | null>(null);
  const { lazyParams, setLazyParams } = useLazyParams();

  const workspaceId = selectedWorkspace?.uid as string | undefined;
  const shouldSkipBudgets = !workspaceId;

  const {
    data: expenseData,
    loading: expenseLoading,
    error: expenseError,
    refetch,
  } = useExpensesQuery({
    //skip: !selectedBudgetUid,
    variables: {
      where: { Budget_SOME: { uid: selectedBudgetUid } },
      expensesConnectionWhere2: { Budget_SOME: { uid: selectedBudgetUid } },
    },
  });
  useEffect(() => {
    refetch();
  }, [selectedBudgetUid]);

  useEffect(() => {
    if (
      confirm &&
      expenseData?.expenses &&
      expenseData.expenses.length === 0 &&
      expenseData.expensesConnection?.totalCount === 0
    ) {
      console.log("useEffect confirm expenseData:", confirm, expenseData);
      toast.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("You need to add an expense first!"),
        life: 3000,
      });
      setConfirm(false);
    }
  }, [confirm, expenseData]);

  const [
    generateAccrualMutation,
    { data: generateAccrualData, loading: generateAccrualLoading, error: generateAccrualError },
  ] = useGenerateAccrualMutation();
  const [generateAccrualPdfMutation, { data: accrualPDFData, loading: accrualPDFLoading, error: accrualPDFError }] =
    useGenerateAccrualPdfMutation();

  useEffect(() => {
    if (selectedWorkspace) {
      setLazyParams((prev) => ({ ...prev, first: 0, rows: 10 }));
      setTabs([{ id: "list", title: t("Budgets"), isClosable: false }]);
      setActiveTabIndex(0);
      setSelectedItem(null);
      tableContext.refetch();
    }
  }, [selectedWorkspace]);

  const [updateBudgetsMutation, { data: updatedBudgetData, loading: updateLoading, error: updateError }] =
    useUpdateBudgetsMutation({
      variables: {},
    });

  console.log("selectedWorkspace", selectedWorkspace);
  const toAccrue = async () => {
    try {
      setAccrueLoading(true);
      if (!selectedItem?.uid || !selectedWorkspace?.uid) return;
      if (!expenseData?.expenses?.length) return;

      const PDFData: any[] = [];
      console.log("toAccrue expenseData:", expenseData);
      await Promise.all(
        expenseData.expenses.map((expense: any) => {
          generateAccrualMutation({
            variables: {
              input: {
                budgetUid: selectedBudgetUid,
                siteUid: selectedWorkspace?.uid,
                totalAmount: expense.totalCost,
                operationMethod: expense.mainCategory,
              },
            },
          }),
            PDFData.push({
              budgetUid: selectedBudgetUid,
              siteUid: selectedWorkspace?.uid,
              totalAmount: expense.totalCost,
              operationMethod: expense.mainCategory,
            });
        }),
      ).then(() => {
        generateAccrualPdfMutation({
          variables: {
            input: {
              data: PDFData,
            },
          },
        });
      });
      tableContext.refetch();

      updateBudgetsMutation({
        variables: {
          where: { uid: selectedItem?.uid },
          update: { status: "Accrued" },
        },
      })
        .then((response) => {
          setDelDia(false);
          tableContext.refetch();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Accrual generated successfully"),
            life: 3000,
          });
          setConfirm(false);
          setAccrueLoading(false);
        })
        .catch((err) => {
          throw err;
        });
    } catch (err) {
      setAccrueLoading(false);

      console.error("Accrual mutation failed:", err);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err,
        life: 2000,
      });
    }
  };

  const getClassificationCategory = async () => {
    await ClassificationsService.findSelectedClassification({
      label: ["Budget"],
    })
      .then((res) => {
        const types: any[] = [];
        res.data.root.children[0].children.map((item: any) => {
          types.push({ name: item.name, code: item.code, typeName: item.name.replace(/[-\s]/g, "") });
        });
        setTypeData(types);
      })
      .catch((err) => {
        console.log("err--------", err);
      });
  };
  useEffect(() => {
    getClassificationCategory();
  }, []);

  const openFormDialog = (type: any) => {
    setActiveType(type);
    setDialogVisible(true);
  };
  const closeDialog = () => {
    setDialogVisible(false);
    setActiveType(null);
  };

  const deleteBudget = () => {
    updateBudgetsMutation({
      variables: {
        where: { uid: selectedItem?.uid },
        update: { isDeleted: true },
      },
    })
      .then((response) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Budget deleted successfully"),
          life: 3000,
        });
      })
      .catch((err) => {
        setDelDia(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const columns: IColumn[] = [
    {
      field: "select",
      header: "Select",
      style: { width: "5em" },
      template: (rowsData: any, dataIndex: number) => {
        const openBudgetInTab = (row: any) => {
          const tabId = `${row.uid}`;
          setTabs((prev) => {
            const existsIndex = prev.findIndex((t) => t.id === tabId);
            if (existsIndex !== -1) {
              setActiveTabIndex(existsIndex);
              return prev;
            }
            const newTabs = [
              ...prev,
              { id: tabId, title: row.name || t("Budget"), typeNo: row.type, isClosable: true },
            ];
            setActiveTabIndex(newTabs.length - 1);
            return newTabs;
          });
        };
        return (
          <>
            <Button
              icon="pi pi-sign-in"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                openBudgetInTab(rowsData);
              }}
            />
          </>
        );
      },
    },
    {
      field: "name",
      header: "Budget Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          budgetsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          budgetsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Budget Type",
      field: "type",
      template: (rowData: any) => {
        return (
          <>
            {rowData?.type === "1" && t("Dues")}
            {rowData?.type === "2" && t("Other")}
            {rowData?.type === "3" && t("Fuel")}
            {rowData?.type === "4" && t("Carry Over and Advance Establishment")}
            {rowData?.type === "5" && t("Advance Establishment")}
            {rowData?.type === "6" && t("Advance Investment")}
          </>
        );
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          budgetsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          budgetsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Status",
      field: "status",
      template: (rowData: any) => {
        return (
          <>
            {rowData?.status === "Created" && t("Created")}
            {rowData?.status === "Accrued" && t("Accrued")}
          </>
        );
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          budgetsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          budgetsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "startDate",
      header: "Start Date",
      sortable: true,
      filter: false,
      filterType: "date",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          budgetsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          budgetsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
      template: (rowsData: any, dataIndex: number) => {
        return (
          <>
            <span>{moment(rowsData?.startDate).format("DD.MM.YYYY")} </span>
          </>
        );
      },
    },
    {
      field: "endDate",
      header: "End Date",
      sortable: true,
      filter: false,
      filterType: "date",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          budgetsWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          budgetsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
      template: (rowsData: any, dataIndex: number) => {
        return (
          <>
            <span>{moment(rowsData?.endDate).format("DD.MM.YYYY")} </span>
          </>
        );
      },
    },
  ];
  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      handleDelete: () => {
        setDelDia(true);
      },
      handleEdit: (rowData: any) => {
        if (rowData.status !== "Accrued") {
          setEditDia(true);
        } else {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("This item has been accrued and cannot be edited"),
            life: 3000,
          });
        }
      },

      handleAccrue: (rowData: any) => {
        if (rowData.status !== "Accrued") {
          setConfirm(true);
          setSelectedBudgetUid(selectedItem.uid);
        } else {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("This item has already been accrued and cannot be accrued again"),
            life: 3000,
          });
        }
      },
      handleExport: (rowData: any) => {
        if (rowData.status === "Accrued") {
          console.log("----", rowData);
          setPDFViewer(true);
        } else {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("This item has not been accrued yet and cannot be exported"),
            life: 3000,
          });
        }
      },
      setSelectedItem,
    },
    isGeneralSearch: true,
  };

  const budgetsMapper = (data: any) => {
    if (!data?.budgets?.length) {
      return { budgets: [], totalCount: 0 };
    }
    let budgets = {
      data: data.budgets,
      totalCount: data?.budgetsConnection?.totalCount,
    };

    return budgets;
  };

  const tableContext = useTable({
    columns,
    dataMapper: budgetsMapper,
    query: useBudgetsQuery,
    queryContext: {
      skip: shouldSkipBudgets,
      variables: {
        budgetsWhere2: {
          Site: {
            uid_IN: [selectedWorkspace?.uid],
          },
          isDeleted: false,
        },
        budgetsConnectionWhere2: {
          Site: {
            uid_IN: [selectedWorkspace?.uid],
          },
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Contains}`]: searchValue };
      });

      return {
        budgetsWhere2: {
          OR: query,
        },
        budgetsConnectionWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const tieredMenuItems: MenuItem[] = useMemo(
    () =>
      typeData.map((item) => ({
        label: t(item.name),
        command: () => openFormDialog(item),
      })),
    [typeData],
  );

  const activeSiteUid = selectedWorkspace?.uid;

  const tiredMenuTemplate = () => {
    return (
      <>
        <TieredMenu model={tieredMenuItems} popup ref={menu} breakpoint="767px" style={{ width: "230px" }} />
        <Button
          icon="pi pi-plus"
          // label={t("New Budget")}
          // title={t("New Budget")}
          className="p-button p-button-primary mr-2"
          rounded
          onClick={(e: any) => menu.current?.toggle(e)}
        />
      </>
    );
  };
  return (
    <div className="card">
      <SiteDropdown onChange={setSelectedWorkspace} />

      {selectedWorkspace && (
        <>
          <BudgetDetailCards />
          <div style={{ marginTop: 8 }}>
            <TabView activeIndex={activeTabIndex} onTabChange={(e) => setActiveTabIndex(e.index)} scrollable>
              {tabs.map((tab) => (
                <TabPanel
                  key={tab.id}
                  header={
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span>{tab.title}</span>
                      {tab.isClosable ? (
                        <Button
                          icon="pi pi-times"
                          className="p-button-text p-button-rounded p-button-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTabs((prev) => {
                              const idx = prev.findIndex((t) => t.id === tab.id);
                              const next = prev.filter((t) => t.id !== tab.id);
                              setActiveTabIndex((current) => {
                                if (current > idx) return current - 1;
                                if (current === idx) return Math.max(0, current - 1);
                                return current;
                              });
                              return next;
                            });
                          }}
                          style={{ width: 20, height: 20, padding: 0 }}
                        />
                      ) : (
                        <div style={{ width: "0px", height: "20px" }}></div>
                      )}
                    </div>
                  }
                >
                  {tab.id === "list" ? (
                    <>
                      <SignumTable
                        registerTable={tableContext}
                        tiredMenuTemplate={tiredMenuTemplate()}
                        budgetTable={true}
                      />
                    </>
                  ) : (
                    <BudgetDetailTreeAndTable typeNo={tab.typeNo} tabInfo={tab} />
                  )}
                  {delDia === true && (
                    <SignumDeleteDialog
                      delDia={delDia}
                      setDelDia={setDelDia}
                      handleDeleteItem={deleteBudget}
                      itemName={selectedItem?.name ?? ""}
                      loading={updateLoading}
                    />
                  )}
                  {expenseData?.expenses && expenseData.expenses.length > 0 ? (
                    <SignumGeneralDialog
                      title={t("Are you sure you want to Accrue?")}
                      show={confirm}
                      handleFormClose={() => {
                        setConfirm(false);
                      }}
                      // handleSubmit={toAccrue}
                      submitButtonLoading={accrueLoading}
                      footer={
                        <div id="Accrual">
                          <Button
                            label={t("Cancel")}
                            icon="pi pi-times"
                            onClick={() => setConfirm(false)}
                            className="p-button-text"
                          />
                          <Button
                            label={t("Confirm")}
                            icon="pi pi-check"
                            onClick={toAccrue}
                            autoFocus
                            loading={accrueLoading}
                          />
                        </div>
                      }
                      // onHide={() => setConfirm(false)}
                    ></SignumGeneralDialog>
                  ) : null}
                </TabPanel>
              ))}
            </TabView>
          </div>
        </>
      )}
      {PDFViewer && (
        <>
          <PDFviewerDialog selectedItem={selectedItem} setPDFViewer={setPDFViewer} />
        </>
      )}

      {dialogVisible && activeType && (
        <>
          {["Dues", "CarryOverandAdvanceEstablishment", "AdvanceEstablishment"].includes(activeType.typeName) && (
            <DuesBudgetForm
              activeBudgetType={activeType}
              closeDialog={closeDialog}
              dialogVisible={dialogVisible}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
            />
          )}

          {activeType.typeName === "Other" && (
            <OtherBudgetForm
              activeBudgetType={activeType}
              closeDialog={closeDialog}
              dialogVisible={dialogVisible}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
            />
          )}

          {activeType.typeName === "Fuel" && (
            <FuelBudgetForm
              activeBudgetType={activeType}
              closeDialog={closeDialog}
              dialogVisible={dialogVisible}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
            />
          )}

          {activeType.typeName === "AdvanceInvestment" && (
            <AdvenceInvestmentBudgetForm
              activeBudgetType={activeType}
              closeDialog={closeDialog}
              dialogVisible={dialogVisible}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
            />
          )}
        </>
      )}
      {editDia && selectedItem && (
        <>
          {["1", "4", "5"].includes(selectedItem.type) && (
            <DuesBudgetForm
              activeBudgetType={selectedItem}
              closeDialog={() => setEditDia(false)}
              dialogVisible={editDia}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
              editDia
              selectedItem={selectedItem}
            />
          )}

          {selectedItem.type === "2" && (
            <OtherBudgetForm
              activeBudgetType={selectedItem}
              closeDialog={() => setEditDia(false)}
              dialogVisible={editDia}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
              editDia
              selectedItem={selectedItem}
            />
          )}

          {selectedItem.type === "3" && (
            <FuelBudgetForm
              activeBudgetType={selectedItem}
              closeDialog={() => setEditDia(false)}
              dialogVisible={editDia}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
              editDia
              selectedItem={selectedItem}
            />
          )}

          {selectedItem.type === "6" && (
            <AdvenceInvestmentBudgetForm
              activeBudgetType={selectedItem}
              closeDialog={() => setEditDia(false)}
              dialogVisible={editDia}
              selectedWorkspace={selectedWorkspace}
              siteUid={activeSiteUid}
              refetch={tableContext.refetch}
              editDia
              selectedItem={selectedItem}
            />
          )}
        </>
      )}
    </div>
  );
};

export default SiteBudgetsPage;
