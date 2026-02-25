import { useEffect, useState } from "react";
import { SignumToolbar } from "@/components/SignumComponents";
import useToast from "../../../hooks/useToast";
import { useTranslation } from "react-i18next";
import { useBudgetTreesQuery } from "@/graphql/queries/site/budgetTree.queries.general.hooks";
import { Column } from "primereact/column";
import { TreeTable } from "primereact/treetable";
import { TreeNode } from "primereact/treenode";
import { BudgetTreeImportForm } from "../forms/BudgetTreeImportForm";
import { SiteDropdown } from "./SiteDropdown";
import { BudgetTypeDropdown } from "./BudgetTypeDropdown";
import { Dialog } from "primereact/dialog";
import { TabPanel, TabView } from "primereact/tabview";
import ClassificationsService from "../../../services/workorderclassifications";

export default function BudgetTree() {
  const [showAddDocumentDia, setShowAddDocumentDia] = useState<boolean>(false);
  const [tabValue, setTabValue] = useState<number>(0);
  const [selectedType, setSelectedType] = useState<{ name: string; code: string }>({ name: "", code: "" });
  const [showSelectTypeDia, setShowSelectTypeDia] = useState<boolean>(false);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [site, setSite] = useState<any>(null);
  const [typeData, setTypeData] = useState<any[]>([]);

  const {
    data: budgetTreeData,
    loading: budgetLoading,
    error: budgetError,
    refetch,
  } = useBudgetTreesQuery({
    variables: {
      where: { typeNo: tabValue.toString() || "", isDeleted: false },
    },
  });
  const getClassificationCategory = async () => {
    await ClassificationsService.findSelectedClassification({
      label: ["Budget"],
    })
      .then((res) => {
        const types: any[] = [];
        res.data.root.children[0].children.map((item: any) => {
          types.push({ name: t(item.name), code: item.code, typeName: item.name.replace(/[-\s]/g, "") });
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

  useEffect(() => {
    refetch();
  }, [tabValue]);
  const readFile = () => {
    fetch("../../../../BudgetTemplate.xlsx")
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "BudgetTemplate.xlsx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.message,
          life: 2000,
        });
      });
  };

  const mapBudgetTreeToTreeNodes = (budgetTrees: any[]): TreeNode[] => {
    return budgetTrees.map((tree) => ({
      key: tree.uid,
      data: { name: tree.name || "BudgetTree" },
      children:
        tree.BudgetMain?.map((main: any) => ({
          key: main.uid,
          data: { name: main.name || "BudgetMain" },
          children:
            main.BudgetSub?.map((sub: any) => ({
              key: sub.uid,
              data: { name: sub.name || "BudgetSub" },
              leaf: true,
            })) || [],
        })) || [],
    }));
  };
  const handleTypeChange = (TypeData: any) => {
    setTabValue(TypeData.code);
  };
  const handleBudgetTypeChange = (TypeData: any) => {
    setShowAddDocumentDia(true);
    setSelectedType(TypeData);
    setShowSelectTypeDia(false);
  };
  useEffect(() => {
    if (!showAddDocumentDia) {
      refetch();
    }
  }, [showAddDocumentDia, refetch]);
  return (
    <div>
      <div className="container" id="ContextMenuBox">
        <SignumToolbar handleImport={() => setShowSelectTypeDia(true)} handleExport={readFile} />
        <div className="field" id="BudgetTreeBox">
          <BudgetTypeDropdown onChange={handleTypeChange} optionsData={typeData} />
          <TreeTable
            value={mapBudgetTreeToTreeNodes(budgetTreeData?.budgetTrees || [])}
            loading={budgetLoading}
            tableStyle={{ minWidth: "50rem" }}
          >
            <Column field="name" header="" expander />
          </TreeTable>
        </div>
      </div>

      <Dialog
        id="AddBudgetTypeDialog"
        header={t("Select a Budget Type")}
        visible={showSelectTypeDia}
        style={{ width: "25vw" }}
        footer={<BudgetTypeDropdown onChange={handleBudgetTypeChange} optionsData={typeData} />}
        onHide={() => {
          setShowSelectTypeDia(false);
        }}
      ></Dialog>

      {showAddDocumentDia && (
        <BudgetTreeImportForm
          setShowAddDocumentDia={setShowAddDocumentDia}
          showAddDocumentDia={showAddDocumentDia}
          typeNo={selectedType?.code}
        />
      )}
    </div>
  );
}
