import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";

import { SignumLoading } from "../../../../components/SignumComponents";
import "../../styles/Detail.css";

interface Params {
  requestedSpares: any;
  loading?: any;
}
export const RequestedSpares = ({ requestedSpares, loading}: Params) => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="">
      <div className="grid">
        <div className="m-4 text-lg font-bold">{t("Requested Materials List")}</div>
      </div>
      <div>
        {loading ? (
          <SignumLoading />
        ) : (
          <DataTable
            value={requestedSpares}
            scrollable
            scrollHeight="40vh"
            showGridlines
            emptyMessage={t("Requested Materials Not Found")}
          >
            <Column field="name" sortable header={t("Spare Parts")} style={{ width: "70%" }}></Column>
            <Column field="amount" header={t("Requested Amount")} style={{ width: "70%" }}></Column>
            <Column field="measurementUnit" header={t("Unit")} style={{ width: "70%" }}></Column>
            <Column field="materialRequestedDate" header={t("Requested Date")} style={{ width: "70%" }}></Column>
            <Column field="requestedBy" header={t("Requesting User")} style={{ width: "70%" }}></Column>

          </DataTable>
        )}
      </div>
    </div>
  );
};
