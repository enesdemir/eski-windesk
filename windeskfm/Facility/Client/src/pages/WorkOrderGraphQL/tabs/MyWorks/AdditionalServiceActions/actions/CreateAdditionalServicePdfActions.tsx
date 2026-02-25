import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import moment from "moment";
import { Column } from "primereact/column";
import { ColumnGroup } from "primereact/columngroup";
import { DataTable } from "primereact/datatable";
import { Row } from "primereact/row";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../../../../app/hook";
import { SignumSlidingDialog } from "../../../../../../components/SignumComponents";
import "../../../../styles/CreatePdf.css";
import { CreatePdfActions } from "../../CommonActions/CreatePdfActions";
import { useGetUsersLazyQuery } from "../../../../../../graphql/queries/user/userMain.gueries.general.hooks";
import useToast from "../../../../../../hooks/useToast";
import { useGetSparePartsLazyQuery } from "../../../../../../graphql/queries/asset/spareMain.queries.general.hooks";
import { formatToHoursAndMinutes } from "@/utils/formatDuration";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  taskHistoryData?: any;
  loading?: any;
}

export const CreateAdditionalServicePdfActions = ({ show, setShow, task = null, taskHistoryData, loading }: Params) => {
  const { t } = useTranslation(["common"]);
  const [spareParts, setSpareParts] = React.useState<any>([]);
  const [efforts, setEfforts] = React.useState<any>([]);
  const [totalEfforts, setTotalEfforts] = React.useState<any>("");
  const [totalSpareParts, setTotalSpareParts] = React.useState<any>("");
  const auth = useAppSelector((state) => state.auth);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const realm = auth.auth.realm;

  const [getUsersInfo, { data: getUsersInfoData, loading: getUsersInfoLoading, error: getUsersInfoError }] =
    useGetUsersLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
          isActive: true,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          isActive: true,
          referenceId_IN: [], //users ids array
        },
      },
    });

  const [getSparesInfo, { data: getSparesInfoData, loading: getSparesInfoLoading, error: getSparesInfoError }] =
    useGetSparePartsLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          id_IN: [], //spare parts ids array
        },
        measurementUnitByMeasurementUnitsConnectionWhere2: {
          node: {
            language: language,
          },
        },
      },
    });

  useEffect(() => {
    mappedEffortsWithRealUsers();
    mappedSparePartsWithDetails();
  }, [task]);

  useEffect(() => {
    setTotalEfforts(0);

    efforts?.forEach((effort: any) => {
      const durationParts = effort.effortDuration.split(":"); // Kolon ile ayırarak alıyoruz (gün:saat:dakika)
      const days = parseInt(durationParts[0], 10);
      const hours = parseInt(durationParts[1], 10);
      const minutes = parseInt(durationParts[2], 10);

      const totalHours = days * 24 + hours + minutes / 60;

      setTotalEfforts((prev: number) => prev + totalHours); // Yuvarlamadan direkt toplamı alıyoruz
    });
  }, [efforts]);

  useEffect(() => {
    let totalAmountOfUsedSpareParts = 0;

    spareParts?.forEach((spare: any) => {
      // Saati dakikaya çevirerek toplamı al
      totalAmountOfUsedSpareParts += spare?.amount;
    });
    setTotalSpareParts(totalAmountOfUsedSpareParts);
  }, [spareParts]);

  const getSparePartUsers = async (spares: any) => {
    let users: any = [];
    let spareUsersIDs = spares?.map((spare: any) => {
      return spare?.userReferenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: spareUsersIDs,
      },
    };
    await getUsersInfo({ variables: params })
      .then((res) => {
        users = res.data?.users?.[0]?.parentOfUsers;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return users || [];
  };

  const getSparePartDetails = async (spares: any) => {
    let spareParts: any = [];
    let sparePartIDs = spares?.map((spare: any) => {
      return +spare?.referenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        id_IN: sparePartIDs,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          language: language,
        },
      },
    };
    await getSparesInfo({ variables: params })
      .then((res) => {
        spareParts = res.data?.assetSpares?.map((spare: any) => {
          return {
            name: spare?.name,
            id: spare?.id,
            measurementUnit: spare?.assetType?.[0]?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name,
            description: spare?.description,
          };
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return spareParts || [];
  };

  const mappedSparePartsWithRealUsers = async () => {
    let spareUserIDs = await getSparePartUsers(task?.usedSpareParts);
    let spares = task?.usedSpareParts?.map((spare: any) => {
      let user = spareUserIDs.find((user: any) => user?.referenceId === spare?.userReferenceId);
      return {
        startDate: moment(spare?.startDate).format("DD.MM.YYYY  HH:mm"),
        endDate: moment(spare?.endDate).format("DD.MM.YYYY  HH:mm"),
        amount: spare?.amount,
        name: spare?.name,
        user: user?.firstName + " " + user?.lastName,
        id: +spare?.referenceId,
      };
    });
    return spares;
  };

  const mappedSparePartsWithDetails = async () => {
    let spareDetails = await getSparePartDetails(task?.usedSpareParts);
    let sparesWithUsers = await mappedSparePartsWithRealUsers();

    let spares = sparesWithUsers?.map((spareWithUser: any) => {
      let sparePartWithDetail = spareDetails.find((spareDetail: any) => +spareDetail?.id === +spareWithUser?.id);
      return {
        name: sparePartWithDetail?.name,
        amount: spareWithUser?.amount,
        measurementUnit: sparePartWithDetail?.measurementUnit,
        user: spareWithUser?.user,
        id: sparePartWithDetail?.id,
      };
    });
    setSpareParts(spares);
    return spares;
  };

  const requestData = [
    {
      title: t("Request Type"),
      content: task?.requestType?.name || "-",
    },
    {
      title: t("Requested By"),
      content: task?.requestedBy?.name || "-",
    },
    {
      title: t("Location"),
      content: task?.requestedSpaces?.name || "-", //todo merve check this
    },
  ];

  const dateData = [
    {
      title: t("Date"),
      content: task?.createdAt ? moment(task?.createdAt).format("DD-MM-YYYY") : "-",
    },
    {
      title: t("Time"),
      content: task?.createdAt ? moment(task?.createdAt).format("HH:mm:ss") : "-",
    },
  ];
  const getEffortUsers = async (efforts: any) => {
    let users: any = [];
    let effortsUsersIDs = efforts?.map((effort: any) => {
      return effort?.userReferenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: effortsUsersIDs,
      },
    };
    await getUsersInfo({ variables: params })
      .then((res) => {
        users = res.data?.users?.[0]?.parentOfUsers;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return users || [];
  };

  const mappedEffortsWithRealUsers = async () => {
    let effortUserIDs = await getEffortUsers(task?.efforts);
    let efforts = task?.efforts?.map((effort: any) => {
      let user = effortUserIDs.find((user: any) => user?.referenceId === effort?.userReferenceId);
      return {
        startDate: moment(effort?.startDate).format("DD.MM.YYYY  HH:mm"),
        endDate: moment(effort?.endDate).format("DD.MM.YYYY  HH:mm"),
        effortDuration: effort?.effortDuration,
        effortType: t(effort?.effortType),
        effortDescription: effort?.description,
        user: user?.firstName + " " + user?.lastName,
        id: effort?.id,
      };
    });

    setEfforts(efforts);
    return efforts;
  };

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
  const footerGroupEffortTotal = (
    <ColumnGroup>
      <Row>
        <Column footer={t("Labor Total")} colSpan={4} footerStyle={{ textAlign: "right" }} />
        <Column footer={formatToHoursAndMinutes(totalEfforts) + " " + t("Hours")} />
      </Row>
    </ColumnGroup>
  );
  const footerGroupSparePartTotal = (
    <ColumnGroup>
      <Row>
        <Column footer={t("Materials Total")} colSpan={3} footerStyle={{ textAlign: "right" }} />
        <Column footer={totalSpareParts} />
      </Row>
    </ColumnGroup>
  );
  return (
    <CreatePdfActions show={show} setShow={setShow} task={task}>
      <div className="col">
        <div className="border-round-sm font-bold " style={{ float: "right" }}>
          {realm === "IFM" && <img src={"/assets/logos/logo-tr-ifm.png"} alt="" style={{ height: "6rem" }} />}
          {realm === "SIGNUMDEMO" && (
            <img src={"/assets/logos/signumtte-logo_eski.svg"} alt="" style={{ height: "3rem" }} />
          )}
        </div>
      </div>
      {/* <div className="col">
        <div className="border-round-sm font-bold " style={{ float: "right" }}>
          {realm === "IFM" && <img src={"/assets/logos/logo-tr-ifm.png"} alt="" style={{ height: "6rem" }} />}
          {realm === "SIGNUMDEMO" && <img src={"/assets/logos/signumtte_logo.png"} alt="" style={{ height: "3rem" }} />}
        </div>
      </div> */}
      <div className="col-12 text-align-center">
        <div className="align-items-center">
          <div className="text-900 mr-3 font-bold text-2xl text-center">{t("WORK ORDER")}</div>
        </div>
      </div>
      <div className="col-12">
        <div className="grid">
          <div className="col-6">
            <div className="border-round-sm font-bold">
              <DataTable value={requestData} showGridlines emptyMessage={t("No results found")}>
                <Column field="title" header="#" className="font-bold"></Column>
                <Column field="content" header={task?.id}></Column>
              </DataTable>
            </div>
          </div>
          <div className="col-6">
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
        <div className="grid grid-nogutter ">
          <div
            className="col-3 p-5 surface-border flex align-items-start sm:align-items-center border-1"
            style={{ borderRight: "none !important" }}
          >
            <div className="text-900 mr-3 font-semibold text-lg">{t("Description")}</div>
          </div>
          <div className="col-9 p-5 surface-border flex align-items-start sm:align-items-center border-1">
            <div className="font-medium text-lg">{task?.description}</div>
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
      <div className="col-12">
        <div className="text-900 mr-3 font-bold">{t("Materials Used")}</div>
        <div className="border-round-sm font-bold">
          <DataTable
            value={spareParts}
            showGridlines
            loading={loading}
            footerColumnGroup={footerGroupSparePartTotal}
            emptyMessage={t("No results found")}
          >
            <Column field="name" header={t("Spare Parts")} body={(rowData) => rowData.name || "-"}></Column>
            <Column
              field="measurementUnit"
              header={t("Measurement Unit")}
              body={(rowData) => rowData.measurementUnit || "-"}
            ></Column>
            <Column field="user" header={t("Name-Surname")} body={(rowData) => rowData.user || "-"}></Column>
            <Column field="amount" header={t("Amount Used")} body={(rowData) => rowData.amount || "-"}></Column>
          </DataTable>
        </div>
      </div>
      <div className="col-12">
        <div className="text-900 mr-3 font-bold">{t("Labor Use (man/hour)")}</div>
        <div className="border-round-sm font-bold">
          <DataTable
            value={efforts}
            showGridlines
            loading={loading}
            footerColumnGroup={footerGroupEffortTotal}
            emptyMessage={t("No results found")}
          >
            <Column field="user" header={t("Name-Surname")} body={(rowData) => rowData.user || "-"}></Column>
            <Column
              field="effortDescription"
              header={t("Description")}
              body={(rowData) => rowData.effortDescription || "-"}
            ></Column>
            <Column field="startDate" header={t("Start Date")} body={(rowData) => rowData.startDate || "-"}></Column>
            <Column field="endDate" header={t("End Date")} body={(rowData) => rowData.endDate || "-"}></Column>
            <Column
              field="effortDuration"
              header={t("Hours")}
              body={(rowData) => rowData.effortDuration || "-"}
            ></Column>
          </DataTable>
        </div>
      </div>
    </CreatePdfActions>
  );
};
