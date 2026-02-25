import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { TreeNode } from "primereact/treenode";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { useBudgetTreesQuery } from "@/graphql/queries/site/budgetTree.queries.general.hooks";
import { useCreateExpenseMutation } from "@/graphql/mutations/site/addExpense.mutation.hooks";
import useToast from "@/hooks/useToast";
import ExpensesTable from "./ExpensesTable";
import { useExpensesQuery } from "@/graphql/queries/site/getExpenses.queries.general.hooks";
import ConsumptionElectricForm from "../forms/ConsumptionElectricForm";
import CaretakerConsumptionWaterForm from "../forms/careTakerForms/CaretakerConsumptionWaterForm";
import OtherExpensesForm from "../forms/otherExpensesForms/OtherExpensesForm";
import BlockCleaningWaterConsumptionExpensesForm from "../forms/landscapingMaintenanceAndIrrigationForms/BlockCleaningWaterConsumptionExpensesForm";
import PestControlAndLandscapingMaintenanceExpensesForm from "../forms/landscapingMaintenanceAndIrrigationForms/PestControlAndLandscapingMaintenanceExpensesForm";
import LandscapeIrrigationExpensesForm from "../forms/landscapingMaintenanceAndIrrigationForms/LandscapeIrrigationExpensesForm";
import LawnMowerFuelExpensesForm from "../forms/landscapingMaintenanceAndIrrigationForms/LawnMowerFuelExpensesForm";
import MaintenanceAndRepairForm from "../forms/MaintenanceAndRepairForm";
import CaretakerConsumptionFuelForm from "../forms/careTakerForms/CaretakerConsumptionFuelForm";
import CaretakerConsumptionElectricForm from "../forms/careTakerForms/CaretakerConsumptionElectricForm";

type BudgetDetailTreeAndTableProps = {
  typeNo?: string;
  tabInfo?: any;
};

const BudgetDetailTreeAndTable = ({ typeNo, tabInfo }: BudgetDetailTreeAndTableProps) => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [refreshFlag, setRefreshFlag] = useState(false);

  const [formCategory, setFormCategory] = useState<string>("");
  const [mainCategory, setMainCategory] = useState<string>("");
  const [treeNodes, setTreeNodes] = useState<TreeNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [treeSearch, setTreeSearch] = useState<string>("");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [formName, setFormName] = useState<string>("");
  const [budgetSubUid, setBudgetSubUid] = useState<string>("");
  const [formQuantity, setFormQuantity] = useState<number | null>(null);
  const [formUnitPrice, setFormUnitPrice] = useState<number | null>(null);
  const [formValues, setFormValues] = useState<any>({});

  const handleFormValuesChange = (values: any) => {
    setFormValues(values);
    AddExpense(values);
  };
  const wrapperTopRef = useRef<HTMLDivElement | null>(null);
  const HEADER_OFFSET = 60;

  const scrollToElementTop = (el: HTMLElement, offset: number = 0) => {
    const rect = el.getBoundingClientRect();
    const y = rect.top + window.pageYOffset - offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const [createExpenseMutation, { data: createExpenseData, loading: createExpenseLoading, error }] =
    useCreateExpenseMutation();

  const typeNoFromParams = useMemo(() => {
    if (typeNo && String(typeNo).length > 0) {
      return String(typeNo);
    }
    const type = searchParams.get("type");
    return type ?? "0";
  }, [searchParams, typeNo]);

  const { data, loading, refetch } = useBudgetTreesQuery({
    variables: {
      where: { typeNo: typeNoFromParams, isDeleted: false },
    },
  });

  useEffect(() => {
    refetch();
  }, [typeNoFromParams, refetch]);

  useEffect(() => {
    const mapBudgetTreeToTreeNodes = (budgetTrees: any[]): TreeNode[] => {
      return (budgetTrees || []).map((tree: any) => ({
        key: tree.uid,
        data: { name: tree.name || "BudgetTree", type: "tree" },
        children:
          tree.BudgetMain?.map((main: any) => ({
            key: main.uid,
            data: { name: main.name || "BudgetMain", type: "main" },
            children:
              main.BudgetSub?.map((sub: any) => ({
                key: sub.uid,
                data: { name: sub.name || "BudgetSub", category: sub.category, type: "sub", budgetSubUid: sub.uid },
                leaf: true,
              })) || [],
          })) || [],
      }));
    };

    setTreeNodes(mapBudgetTreeToTreeNodes(data?.budgetTrees || []));
  }, [data]);

  const leafBudgetSubUids = useMemo(() => {
    const uids: string[] = [];
    const walk = (nodes: TreeNode[]) => {
      for (const n of nodes) {
        if (n.leaf && n.data?.budgetSubUid) {
          uids.push(String(n.data.budgetSubUid));
        }
        if (n.children?.length) walk(n.children);
      }
    };
    walk(treeNodes);
    return Array.from(new Set(uids));
  }, [treeNodes]);

  const {
    data: totalsData,
    loading: totalsLoading,
    refetch: refetchTotals,
  } = useExpensesQuery({
    variables: {
      where: { budgetSubUid_IN: leafBudgetSubUids },
    },
    skip: leafBudgetSubUids.length === 0,
  });

  useEffect(() => {
    if (leafBudgetSubUids.length > 0) refetchTotals();
  }, [refreshFlag, leafBudgetSubUids.join(",")]);

  const totalsMap = useMemo(() => {
    const m = new Map<string, number>();
    const rows = totalsData?.expenses ?? [];
    for (const r of rows) {
      m.set(String(r.budgetSubUid), Number(r.totalCost) || 0);
    }
    return m;
  }, [totalsData]);

  const treeWithTotals: TreeNode[] = useMemo(() => {
    const clone = (node: TreeNode): TreeNode => ({
      ...node,
      data: { ...(node.data || {}) },
      children: node.children ? node.children.map(clone) : undefined,
    });

    const calc = (node: TreeNode): number => {
      // Yaprak: sub ise totalsMap’ten oku
      if (node.leaf && node.data?.budgetSubUid) {
        const val = totalsMap.get(String(node.data.budgetSubUid)) ?? 0;
        node.data.totalCost = val;
        return val;
      }
      // İç düğüm: çocuklarını topla
      let sum = 0;
      if (node.children?.length) {
        for (const child of node.children) {
          sum += calc(child);
        }
      }
      node.data.totalCost = sum;
      return sum;
    };

    const roots = treeNodes.map(clone);
    for (const r of roots) calc(r);
    return roots;
  }, [treeNodes, totalsMap]);

  const { filteredTree, autoExpandedKeys } = useMemo(() => {
    const term = treeSearch.trim().toLocaleLowerCase();
    if (!term) return { filteredTree: treeWithTotals, autoExpandedKeys: {} as Record<string, boolean> };

    const nextExpanded: Record<string, boolean> = {};

    const filterRecursive = (nodes: TreeNode[]): TreeNode[] => {
      const result: TreeNode[] = [];
      for (const node of nodes) {
        const name: string = String(node.data?.name || "");
        const matches = name.toLocaleLowerCase().includes(term);
        let filteredChildren: TreeNode[] = [];
        if (node.children && node.children.length > 0) {
          filteredChildren = filterRecursive(node.children);
        }
        if (matches || filteredChildren.length > 0) {
          if (filteredChildren.length > 0) nextExpanded[String(node.key)] = true;
          result.push({ ...node, children: filteredChildren });
        }
      }
      return result;
    };

    const filtered = filterRecursive(treeWithTotals);
    return { filteredTree: filtered, autoExpandedKeys: nextExpanded };
  }, [treeWithTotals, treeSearch]);

  // targetKey ile eşleşen node'un en üst tree node'unu bul
  const findTopTreeNode = (
    nodes: TreeNode[],
    targetKey: string,
    parentTree: TreeNode | null = null,
  ): TreeNode | null => {
    for (const node of nodes) {
      const currentTree = node.data?.type === "tree" ? node : parentTree;

      if (node.key === targetKey) {
        return currentTree; // en üst tree node'u dön
      }

      if (node.children && node.children.length > 0) {
        const found = findTopTreeNode(node.children, targetKey, currentTree);
        if (found) return found;
      }
    }
    return null;
  };

  const onNodeSelect = (e: { node: TreeNode }) => {
    const node = e.node;
    console.log("Selected node:", node);

    if (!node.leaf) {
      setExpandedKeys((prev) => ({
        ...prev,
        [String(node.key)]: !prev[String(node.key)],
      }));
      return;
    }

    const topTreeNode = findTopTreeNode(treeNodes, String(node.key));
    setMainCategory(topTreeNode?.data?.name);

    setSelectedNode(node);
    setBudgetSubUid(String(node.data?.budgetSubUid || ""));
    setFormName(String(node.data?.name || ""));
    setIsFormOpen(true);

    setTimeout(() => {
      if (wrapperTopRef.current) {
        scrollToElementTop(wrapperTopRef.current, HEADER_OFFSET);
      }
    }, 50);
  };

  const AddExpense = (valuesOverride?: any) => {
    let mainCat;
    switch (mainCategory) {
      case "Eşit Paylı":
        mainCat = "Equal";
        break;
      case "Metrekare Paylı":
        mainCat = "M2";
        break;
      default:
        throw "Main Category is not found!!";
    }
    const v = valuesOverride ?? formValues;
    createExpenseMutation({
      variables: {
        input: {
          category: selectedNode?.data?.category,
          budgetSubUid: budgetSubUid,
          budgetUid: String(tabInfo.id),
          mainCategory: mainCat,
          amount: v?.amount || formQuantity,
          // totalCost: formUnitPrice,
          unitPrice: parseFloat(v?.unitPrice),
          priceIncreaseRate: parseFloat(v?.priceIncreaseRate),
          commonAreaTotalPower: parseFloat(v?.commonAreaTotalPower),
          dailyPowerConsumption: parseFloat(v?.dailyPowerConsumption),
          description: v?.description,
          numberOfCaretakerApartments: parseInt(v?.numberOfCaretakerApartments),
          usageLimit: parseFloat(v?.usageLimit),
          vacantCaretakerApartments: parseInt(v?.vacantCaretakerApartments),
          vacantCaretakerApartmentConsumptionPercentage: parseFloat(v?.vacantCaretakerApartmentConsumptionPercentage),
          monthsForFuelUsage: v?.monthsForFuelUsage,
          estimatedFuelCost: parseFloat(v?.estimatedFuelCost),
          scheduledDay: v?.scheduledDay,
          totalLandscapeArea: parseFloat(v?.totalLandscapeArea),
          estimatedFuelConsumption: parseFloat(v?.estimatedFuelConsumption),
          numberofApartments: parseInt(v?.numberofApartments),
          pestControlAndLandscapingMaintenance: parseFloat(v?.pestControlAndLandscapingMaintenance),
          waterRequirementforLandscapeArea: parseFloat(v?.waterRequirementforLandscapeArea),
          calculationRate: parseFloat(v?.calculationRate),
          numberofBlocks: parseInt(v?.numberofBlocks),
          estimatedWaterConsumptionLimit: parseFloat(v?.estimatedWaterConsumptionLimit),
          costType: v?.costType,
          amountIncludingVAT: parseFloat(v?.amountIncludingVAT),
        },
      },
    })
      .then((response) => {
        if (!response.data?.createExpense?.success) {
          throw new Error(response.data?.createExpense?.message || "Expense creation failed");
        }
        setFormQuantity(null);
        setFormUnitPrice(null);
        setIsFormOpen(false);
        setFormValues({});
        setRefreshFlag((prev) => !prev);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Expense Created"),
          life: 3000,
        });
      })
      .catch((err) => {
        console.error("Error creating expense:", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("There was an error creating the expense"),
          life: 3000,
        });
      });
  };

  const MAX_NAME_CHARS = 40;

  const truncateWithEllipsis = (str = "", max = MAX_NAME_CHARS) => {
    if (str.length <= max) return str;
    const sliced = str.slice(0, max);
    const cutAt = Math.max(sliced.lastIndexOf(" "), max - 3);
    return `${sliced.slice(0, cutAt)}…`;
  };

  return (
    <>
      <div style={{ display: "flex", gap: "1rem" }} ref={wrapperTopRef}>
        <div style={{ width: "30%", minWidth: 320, marginBottom: 0 }}>
          <div className="p-input-icon-left" style={{ marginBottom: 8, width: "100%" }}>
            <i className="pi pi-search" />
            <InputText
              value={treeSearch}
              onChange={(e) => {
                const val = e.target.value;
                setTreeSearch(val);
                if (val) {
                  setExpandedKeys(autoExpandedKeys);
                } else {
                  setExpandedKeys({});
                }
              }}
              placeholder={t("Search") as string}
              className="w-full"
            />
          </div>
          <TreeTable
            value={filteredTree}
            loading={loading}
            tableStyle={{ minWidth: "24rem" }}
            selectionMode="single"
            onSelect={onNodeSelect}
            metaKeySelection={false}
            expandedKeys={expandedKeys}
            onToggle={(e) => setExpandedKeys(e.value)}
          >
            <Column
              field="name"
              header={t("Budget Tree")}
              expander
              body={(row) => {
                const full = String(row?.data?.name || "");
                const short = truncateWithEllipsis(full);
                return (
                  <span
                    className="tt-name"
                    data-pr-tooltip={full} // Tooltip metni
                    data-pr-position="top" // (opsiyonel) konum
                    style={{ whiteSpace: "nowrap" }} // tek satırda kalsın
                  >
                    {short}
                  </span>
                );
              }}
            />
            <Column
              header={t("Total")}
              body={(rowData) => {
                const val = rowData.data?.totalCost ?? 0;
                return <span>{Number(val).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}</span>;
              }}
              style={{ textAlign: "right", width: 160 }}
            />
          </TreeTable>
        </div>

        <div style={{ flex: 1 }}>
          <div className="mb-2">
            <div style={{ display: "flex", justifyContent: "end", alignItems: "center" }} className="mb-3">
              {/* {isFormOpen ? (
                // <Button
                //   label={t("Add")}
                //   icon="pi pi-check"
                //   className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
                //   onClick={() => AddExpense()}
                // />
              ) : null} */}
              {/* <Button
                icon={isFormOpen ? "pi pi-times" : "pi pi-plus"}
                label={!isFormOpen ? t("Add Expense") : ""}
                title={!isFormOpen ? (t("Add Expense") as string) : ""}
                className={
                  isFormOpen
                    ? "p-button p-component  p-button-rounded p-button-danger mr-2"
                    : "p-button p-component  p-button-rounded p-button-primary mr-2"
                }
                onClick={() => setIsFormOpen((prev) => !prev)}
              /> */}
            </div>
            {isFormOpen && (
              <div
                className="p-fluid p-formgrid p-grid"
                style={{ marginBottom: 16, border: "1px dashed var(--surface-300)", borderRadius: 6, padding: 12 }}
              >
                <div
                  className="p-col-12"
                  style={{ marginBottom: 8, fontSize: 12, color: "var(--text-color-secondary)" }}
                >
                  {selectedNode ? (
                    <span>
                      {t("Selected") as string}: {String(selectedNode.data?.name)}
                    </span>
                  ) : null}
                </div>
                <>
                  {selectedNode?.data?.category === "1" && (
                    <ConsumptionElectricForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "2" && (
                    <CaretakerConsumptionElectricForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "3" && (
                    <CaretakerConsumptionWaterForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "4" && (
                    <CaretakerConsumptionFuelForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "5" && (
                    <MaintenanceAndRepairForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "6" && (
                    <LawnMowerFuelExpensesForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "7" && (
                    <PestControlAndLandscapingMaintenanceExpensesForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "8" && (
                    <LandscapeIrrigationExpensesForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "9" && (
                    <BlockCleaningWaterConsumptionExpensesForm onChange={handleFormValuesChange} />
                  )}
                  {selectedNode?.data?.category === "10" && <OtherExpensesForm onChange={handleFormValuesChange} />}
                  {!["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].includes(selectedNode?.data?.category) && (
                    <>
                      <div className="p-col-12 p-md-6">
                        <label htmlFor="expenseName" className="p-d-block" style={{ marginBottom: 4 }}>
                          {t("Kalem Adı") as string}
                        </label>
                        <InputText
                          id="expenseName"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder={t("Örn. Malzeme / Hizmet") as string}
                          className="w-full"
                        />
                      </div>
                      <div className="p-col-6 p-md-3">
                        <label htmlFor="expenseQty" className="p-d-block" style={{ marginBottom: 4 }}>
                          {t("Amount") as string}
                        </label>
                        <InputNumber
                          inputId="expenseQty"
                          value={formQuantity}
                          onValueChange={(e) => setFormQuantity(e.value ?? null)}
                          mode="decimal"
                          minFractionDigits={0}
                          maxFractionDigits={2}
                          className="w-full"
                        />
                      </div>
                      <div className="p-col-6 p-md-3">
                        <label htmlFor="expenseUnitPrice" className="p-d-block" style={{ marginBottom: 4 }}>
                          {t("Unit Price") as string}
                        </label>
                        <InputNumber
                          inputId="expenseUnitPrice"
                          value={formUnitPrice}
                          onValueChange={(e) => setFormUnitPrice(e.value ?? null)}
                          mode="currency"
                          currency="TRY"
                          locale="tr-TR"
                          className="w-full"
                        />
                      </div>
                    </>
                  )}
                </>
              </div>
            )}
          </div>
          <div className="card">
            <ExpensesTable tabInfo={tabInfo} refreshFlag={refreshFlag} />
          </div>
        </div>
      </div>
    </>
  );
};

export default BudgetDetailTreeAndTable;
