import useToast from "@/hooks/useToast";
import { Button } from "primereact/button";
import { OrderList } from "primereact/orderlist";
import React, { Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import UserClassificationService from "../../services/userclassifications";
import EmployeeClassificationsService from "../../services/employeeclassifications";
import WorkOrderClassificationsService from "../../services/workorderclassifications";
import AssetClassificationsService from "../../services/assetclassifications";
import ClassificationsService from "../../services/classifications";
import { LoadingIndicatorComponent } from "survey-react-ui";
import { SortDirection } from "@/Enums/Common/common.enum";
import { SignumGeneralDialog } from "@/components/SignumComponents";


interface Params {
  showOrderDialog: boolean;
  setShowOrderDialog: React.Dispatch<React.SetStateAction<boolean>>;
  checkItemsData: any;
  setCheckItemsData: React.Dispatch<React.SetStateAction<any>>;
  classificationType: string;
  setClassificationType: React.Dispatch<React.SetStateAction<any>>;
  getClassification: any;
}

export const ClassificationsOrderDialog = ({
  showOrderDialog,
  setShowOrderDialog,
  checkItemsData,
  setCheckItemsData,
  classificationType,
  setClassificationType,
  getClassification,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [sortDirection, setSortDirection] = useState<SortDirection.Asc | SortDirection.Desc>(SortDirection.Asc);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const { toast } = useToast();
  const [initialLoad, setInitialLoad] = useState(true);
  const [loading, setLoading] = useState(false); // Loading state

  const itemTemplate = (item: any) => {
    return (
      <div className="flex flex-wrap p-2 align-items-center gap-3">
        <div>
          <span className="font-bold">{item.sortID}</span>
        </div>
        <div>
          <span className="font-bold">{item.name}</span> -<span className="font-bold">{item.code}</span>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (initialLoad && checkItemsData.length > 0) {
      const sortedData = [...checkItemsData].sort((a, b) => a.sortID - b.sortID);
      setCheckItemsData(sortedData);
      setInitialLoad(false);
    }
  }, [checkItemsData, initialLoad]);

  const updateSortIDs = (items: any[]) => {
    return items.map((item, index) => ({
      ...item,
      sortID: index + 1,
    }));
  };

  const handleOrderChange = (e: any) => {
    const updatedItems = updateSortIDs(e.value);
    setCheckItemsData(updatedItems);
  };

  const toggleSort = () => {
    const sortedData = [...checkItemsData].sort((a, b) =>
      sortDirection === SortDirection.Asc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name),
    );
    const updatedItems = updateSortIDs(sortedData);
    setCheckItemsData(updatedItems);
    setSortDirection(sortDirection === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc);
  };

  const showToast = (severity: any, summary: any, detail: any) => {
    toast?.current?.show({
      severity: severity,
      summary: summary,
      detail: detail,
      life: severity === "success" ? 3000 : 2000,
    });
  };

  // handleOrderUpdate fonksiyonunu burada düzenledik.
  const handleOrderUpdate = (service: any) => {
    setLoading(true); // Burada loading'i true yapıyoruz.

    service
      .orderUpdate(checkItemsData)
      .then(() => {
        showToast("success", t("Successful"), t("Classification Order Updated"));
        getClassification();
        setShowOrderDialog(false);
      })
      .catch((err: any) => {
        showToast("error", t("Error"), err.response ? err.response.data.message : err.message);
      })
      .finally(() => {
        setLoading(false); // İşlem bittiğinde loading'i false yapıyoruz.
      });
  };

  const reorderClassification = () => {
    let classificationService;

    switch (classificationType) {
      case "Employee":
        classificationService = EmployeeClassificationsService;
        break;
      case "WorkOrder":
        classificationService = WorkOrderClassificationsService;
        break;
      case "Asset":
        classificationService = AssetClassificationsService;
        break;
      case "Facility":
        classificationService = ClassificationsService;
        break;

      default:
        classificationService = UserClassificationService;
        break;
    }

    handleOrderUpdate(classificationService);
  };

  return (
    <div className="container" id="ConfirmDeleteBox">
      {loading ? (
        <LoadingIndicatorComponent />
      ) : (
          <SignumGeneralDialog
            show={showOrderDialog}
            setShow={setShowOrderDialog}
            title={t("Reorder Classifications")}
            handleSubmit={() => {
              setSubmitted(true);
              reorderClassification();
            }}
          >
            <OrderList
              dataKey="sortID"
              value={checkItemsData}
              onChange={handleOrderChange}
              itemTemplate={itemTemplate}
              header={
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>{t("Classifications")}</span>
                  <Button
                    onClick={toggleSort}
                    label={sortDirection === SortDirection.Asc ? t("Sort A to Z") : t("Sort Z to A")}
                  />
                </div>
              }
              dragdrop
            />
          </SignumGeneralDialog>
      )}
    </div>
  );
};
