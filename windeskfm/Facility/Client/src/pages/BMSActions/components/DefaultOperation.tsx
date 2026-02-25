import React from "react";
import { useTranslation } from "react-i18next";
import { OperationContentProps } from "./types";

const DefaultOperation: React.FC<OperationContentProps> = ({ operationData }) => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="p-fluid grid">
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Operation Name")}:</label>
        <p>{operationData?.name}</p>
      </div>
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Operation Type")}:</label>
        <p>{operationData?.operation_type}</p>
      </div>
      <div className="col-12 md:col-6">
        <label className="font-bold">{t("Status")}:</label>
        <p>{operationData?.isDone ? t("Done") : t("Not Done")}</p>
      </div>
    </div>
  );
};

export default DefaultOperation;
