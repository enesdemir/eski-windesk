import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../components/SignumComponents";
import { SignumLoading } from "../../../../../components/SignumComponents";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import "../../../styles/Detail.css";
import useGetUsersById from "@/hooks/useGetUsers";

interface Params {
  loading: any;
  efforts: any;
  showEffortsDialog: boolean;
  setShowEffortsDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
}
export const MaintenanceTaskScopeEffortsDialog = ({
  loading,
  efforts,
  showEffortsDialog,
  setShowEffortsDialog,
  title,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  const startDateTemplate = (rowData: any) => {
    return <span>{rowData?.startDate ? convertToLocalDateTimeFromUTC(rowData?.startDate, timeZone) : "-"}</span>;
  };

  const endDateTemplate = (rowData: any) => {
    return <span>{rowData?.endDate ? convertToLocalDateTimeFromUTC(rowData?.endDate, timeZone) : "-"}</span>;
  };

  const technicianTemplate = (rowData: any) => {
    const { data, loading } = useGetUsersById(rowData?.effortOfUsersConnection?.edges?.[0]?.node?.referenceId);

    if (loading) return <span> {t("Loading...")} </span>;

    const userInfo = data?.[0];
    const user =
      userInfo?.firstName && userInfo?.lastName
        ? `${userInfo.firstName} ${userInfo.lastName}`
        : userInfo?.username
          ? userInfo.username
          : "-";

    return <span>{user}</span>;
  };

  return (
    <SignumGeneralDialog show={showEffortsDialog} setShow={setShowEffortsDialog} title={title}>
      <div>
        {loading ? (
          <SignumLoading />
        ) : (
          <DataTable value={efforts} scrollable scrollHeight="40vh" showGridlines emptyMessage={t("Efforts Not Found")}>
            <Column
              field="startDate"
              header={t("Start Date")}
              body={startDateTemplate}
              style={{ width: "20%" }}
            ></Column>
            <Column field="endDate" header={t("End Date")} body={endDateTemplate} style={{ width: "20%" }}></Column>
            <Column field="effortDuration" header={t("Effort")} style={{ width: "10%" }}></Column>
            <Column
              field="effortType"
              body={(rowData: any) => {
                if (rowData?.effortType == "Way") {
                  return t("Way");
                } else if (rowData?.effortType == "Work") {
                  return t("Work");
                }
              }}
              header={t("Type")}
              style={{ width: "10%" }}
            ></Column>
            <Column field="description" header={t("Description")} style={{ width: "20%" }}></Column>
            <Column body={technicianTemplate} header={t("Technician")} style={{ width: "20%" }}></Column>
          </DataTable>
        )}
      </div>
    </SignumGeneralDialog>
  );
};
