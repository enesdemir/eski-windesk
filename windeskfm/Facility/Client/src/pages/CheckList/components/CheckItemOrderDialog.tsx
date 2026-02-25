import { OrderList } from "primereact/orderlist";
import React from "react";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog } from "../../../components/SignumComponents";

interface Params {
  showOrderDialog: boolean;
  setShowOrderDialog: React.Dispatch<React.SetStateAction<boolean>>;
  checkItemsData: any;
  setCheckItemsData: React.Dispatch<React.SetStateAction<any>>;
}
export const CheckItemOrderDialog = ({
  showOrderDialog,
  setShowOrderDialog,
  checkItemsData,
  setCheckItemsData,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const itemTemplate = (item: any) => {
    return (
      <div className="flex flex-wrap p-2 align-items-center gap-3">
        <div>
          <span className="font-bold">{item.name}</span> -<span className="font-bold">{item.description}</span>
        </div>
      </div>
    );
  };

  return (
    <SignumGeneralDialog show={showOrderDialog} setShow={setShowOrderDialog} title={t("Reorder Check Items")}>
      <OrderList
        dataKey="sortUUID"
        value={checkItemsData}
        onChange={(e) => setCheckItemsData(e.value)}
        itemTemplate={itemTemplate}
        header={t("Check Items")}
        dragdrop
      ></OrderList>
    </SignumGeneralDialog>
  );
};
