import React, { useEffect } from "react";
import moment from "moment";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../../../../app/hook";

import { SignumDeleteDialog } from "@/components/SignumComponents";
import { useGetUsersLazyQuery } from "@/graphql/queries/user/userMain.gueries.general.hooks";
import "../../styles/Detail.css";
import useToast from "@/hooks/useToast";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";

interface Params {
  taskData: any;
  loading: any;
  handleDeleteNodeFromTask?: any;
  delDia: boolean;
  setDelDia: React.Dispatch<React.SetStateAction<boolean>>;
  showButton?: boolean;
}
export const Efforts = ({ taskData, loading, handleDeleteNodeFromTask, delDia, setDelDia, showButton }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const auth = useAppSelector((state: any) => state.auth);

  const [efforts, setEfforts] = React.useState<any>([]);
  const [selectedEffort, setSelectedEffort] = React.useState<any>(null);

  //todo create a custom hook for this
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
  //todo------------------------------

  useEffect(() => {
    mappedEffortsWithRealUsers();
  }, [taskData]);

  const getEffortUsers = async (efforts: any) => {
    let users: any = [];
    let effortUsersIDs = efforts.map((effort: any) => {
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
        referenceId_IN: effortUsersIDs,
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
    let effortUserIDs = await getEffortUsers(taskData?.efforts);
    let efforts = taskData?.efforts?.map((effort: any) => {
      let user = effortUserIDs.find((user: any) => user?.referenceId === effort?.userReferenceId);
      return {
        startDate: convertToLocalDateTimeFromUTC(effort?.startDate, taskData?.timeZone),
        endDate: convertToLocalDateTimeFromUTC(effort?.endDate, taskData?.timeZone),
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
  const userTemplate = (rowData: any) => {
    return getUsersInfoLoading ? <span>{t("Loading")}</span> : <span>{rowData.user}</span>;
  };
  // Function to format the duration
  const formatDuration = (duration: string) => {
    if (!duration) return "";

    const [days, hours, minutes] = duration.split(":").map(Number);
    if (days === 0 && hours === 0 && minutes === 0) return "0";
    return `${days} ${t("Day")} ${hours} ${t("Hour")} ${minutes} ${t("Minute")}`;
  };

  return (
    <div className="container efforts-container">
      <div>
        <DataTable
          value={efforts}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Efforts Not Found")}
          loading={loading}
        >
          <Column field="startDate" header={t("Start Date")} style={{ width: "20%" }}></Column>
          <Column field="endDate" header={t("End Date")} style={{ width: "20%" }}></Column>
          <Column
            field="effortDuration"
            header={t("Duration")}
            style={{ width: "15%" }}
            body={(rowData) => formatDuration(rowData.effortDuration)}
          ></Column>
          <Column field="effortType" header={t("Type")} style={{ width: "10%" }}></Column>
          <Column field="effortDescription" header={t("Description")} style={{ width: "20%" }}></Column>
          <Column field="user" body={userTemplate} header={t("Technician")} style={{ width: "20%" }}></Column>
          {efforts?.length > 0 && (
            <Column
              field="delete"
              header={t("")}
              style={{ width: "70%" }}
              hidden={showButton === false ? true : false}
              body={(rowData: any) => {
                return (
                  <div className="flex justify-center">
                    <Button
                      id="DisplayItemBtn"
                      icon="pi pi-trash"
                      className="p-button-rounded p-button-danger p-button-text"
                      aria-label="Display Item"
                      onClick={() => {
                        setSelectedEffort(rowData);
                        setDelDia(true);
                      }}
                      title={t("Delete Effort")}
                    />
                  </div>
                );
              }}
            ></Column>
          )}
        </DataTable>
      </div>

      <SignumDeleteDialog
        delDia={delDia}
        setDelDia={setDelDia}
        handleDeleteItem={() => handleDeleteNodeFromTask(selectedEffort?.id?.toString(), "Effort", "effort")}
        customMessage={t("Are you sure delete this effort?")}
      />
    </div>
  );
};
