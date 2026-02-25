import moment from "moment";
import React, { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSupports2Query } from "../../../../../../graphql/queries/workorder/supportTask2.queries.general.hooks";
import { useAppSelector } from "../../../../../../app/hook";
import { CreatePdfActions } from "../../CommonActions/CreatePdfActions";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task?: any;
  taskHistoryData?: any;
}

export const CreateSupportPdfActions = ({ show, setShow, task, taskHistoryData }: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const realm = auth.auth.realm;

  const { data: maintenanceTaskData, loading: maintenanceTaskLoading } = useSupports2Query({
    variables: {
      where: {
        id: task?.task?.id,
      },
      supportTypeWhere2: {
        language: localStorage.getItem("i18nextLng"),
      },
      prioritiyWhere2: {
        language: localStorage.getItem("i18nextLng"),
      },
    },
  });

  const getMaintenanceTasks = () => {
    return maintenanceTaskData?.supports?.[0]?.WorkSpaceSupportMain;
  };

  const maintenanceTasksData = useMemo(() => getMaintenanceTasks(), [maintenanceTaskData]);
  const op = useRef<any>(null);

  const requestData = [
    {
      title: t("Name of Support Service"),
      content: maintenanceTasksData?.[0]?.supportMains?.[0]?.name?.toString()
        ? maintenanceTasksData?.[0]?.supportMains?.[0]?.name?.toString()
        : "-",
    },
    {
      title: t("Start Date"),
      content: moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planStartDate).format("DD-MM-YYYY")
        ? moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planStartDate).format("DD-MM-YYYY")
        : "-",
    },
    {
      title: t("End Date"),
      content: moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planEndDate).format("DD-MM-YYYY")
        ? moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planEndDate).format("DD-MM-YYYY")
        : "-",
    },
  ];

  const dateData = [
    {
      title: t("Date"),
      content: task?.task?.createdAt ? moment(task?.task?.createdAt).format("DD-MM-YYYY") : "-",
    },
    {
      title: t("Time"),
      content: task?.task?.createdAt ? moment(task?.task?.createdAt).format("HH:mm:ss") : "-",
    },
  ];

  const companyData = [
    {
      title: t("Company Name"),
      content: (realm === "IFM" && "IFM") || (realm === "SIGNUMDEMO" && "SİGNUM DEMO"),
    },
    {
      title: t("Address"),
      content:
        (realm === "IFM" && "Finanskent Mahallesi Finans Caddesi No: 46/3 İç Kapı No: 1 Ümraniye/İstanbul") ||
        (realm === "SIGNUMDEMO" && "Hacettepe, Teknokent Ar Ge 5, 06800 Çankaya/Ankara"),
    },
    {
      title: t("Phone Number"),
      content: (realm === "IFM" && "+90 216 690 05 00") || (realm === "SIGNUMDEMO" && "+90 312 491 28 13"),
    },
  ];

  if (!task) return null;

  const dateTemplate = (rowData: any) => {
    const date = rowData?.stateDate;
    const dateValue = date ? moment(date).format("DD-MM-YYYY HH:mm") : "-";
    return <span>{dateValue}</span>;
  };

  const rejectedAcceptedUserTemplate = (rowData: any) => {
    let rejectedAcceptedUserValue;
    if (rowData?.stateRejectedUsersAndDescritions) {
      rejectedAcceptedUserValue =
        rowData?.stateRejectedUsersAndDescritions?.[0].user &&
        rowData?.stateRejectedUsersAndDescritions?.[0].user + "-Rejected";
    }
    if (rowData?.stateApprovedUser && !rowData?.stateRejectedUsersAndDescritions) {
      rejectedAcceptedUserValue = rowData?.stateApprovedUser?.[0] && rowData?.stateApprovedUser?.[0] + "-Accepted";
    }
    if (!rowData?.stateRejectedUsersAndDescritions && !rowData?.stateApprovedUser) {
      rejectedAcceptedUserValue = "-";
    }

    return <span>{rejectedAcceptedUserValue}</span>;
  };

  return (
    <CreatePdfActions show={show} setShow={setShow} task={task}>
      <div className="col">
        <div className="border-round-sm font-bold " style={{ float: "right" }}>
          {realm === "IFM" && (
            <img
              src={"/assets/logos/logo-tr-ifm.png"}
              alt=""
              style={{ height: "6rem" }}
            />
          )}
          {realm === "SIGNUMDEMO" && (
            <img
              src={"/assets/logos/signumtte-logo_eski.svg"}
              alt=""
              style={{ height: "3rem" }}
            />
          )}
        </div>
      </div>
      <div className="col-12 text-align-center">
        <div className="align-items-center">
          <div className="text-900 mr-3 font-bold text-2xl text-center">{t("WORK ORDER")}</div>
        </div>
      </div>
      <div className="col-12">
        <div className="grid">
          <div className="col-8">
            <div className="border-round-sm font-bold">
              <DataTable value={requestData} showGridlines emptyMessage={t("No results found")}>
                <Column field="title" header="#" className="font-bold"></Column>
                <Column field="content" header={task?.task?.woId}></Column>
              </DataTable>
            </div>
          </div>
          <div className="col-4">
            <div className="border-round-sm font-bold">
              <DataTable value={dateData} showGridlines emptyMessage={t("No results found")}>
                <Column field="title" className="font-bold" headerStyle={{ display: "none" }}></Column>
                <Column field="content" headerStyle={{ display: "none" }}></Column>
              </DataTable>
            </div>
          </div>
        </div>
      </div>
      <div className="col-12">
        <div className="text-900 mr-3 font-bold">{t("Work Order History")}</div>
        <div className="border-round-sm font-bold">
          <DataTable value={taskHistoryData} showGridlines emptyMessage={t("No results found")}>
            <Column field="name" header={t("State")} body={(rowData) => rowData.name || "-"}></Column>
            <Column field="stateDate" header={t("Date")} body={dateTemplate}></Column>
            <Column field="stateUser" header={t("Task Assignee")} body={(rowData) => rowData.stateUser || "-"}></Column>
            <Column
              field="rejectedUser"
              header={t("Rejecting / Accepting User")}
              body={rejectedAcceptedUserTemplate}
            ></Column>
          </DataTable>
        </div>
      </div>
    </CreatePdfActions>
  );
};
