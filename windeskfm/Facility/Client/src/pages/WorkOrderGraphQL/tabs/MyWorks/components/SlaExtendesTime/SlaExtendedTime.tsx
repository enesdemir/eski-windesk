import { useEffect, useMemo, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { useAppSelector } from "@/app/hook";
import { useTaskGeneralsQuery } from "@/graphql/queries/workorder/workorderSubSlaExtendedTime.queries.general.hooks";


interface Params {
  taskId: string
}

const SlaExtendedTime = ({
  taskId
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const {
    data: taskData,
    loading: taskLoading,
    error: taskError,
  } = useTaskGeneralsQuery({
    variables:{
      where: {
        edge: {
          isCanceled: false,
          isDeleted: false,
          hasDone: true,
          hasAssignedToUser: true,
          hasApproved: false
        },
        node: {
          isCanceled: false,
          isDeleted: false,
          isSubSlaTimeExtentionState: true
        }
      },
      taskGeneralsWhere2: {
        id: +taskId,
        isCanceled: false,
        isDeleted: false
      }
    }
  });

  console.log("taskData==================", taskData);
  return (
    taskData &&  taskData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection.edges?.length > 0 ?
    <>
      <div className="formgrid grid mt-4">
        <div className="field col-12 md:col-12">
          <h6 style={{ marginBottom: "0.5em" }}> {t("Requested Extension")}</h6>

          <span>
            {taskData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.time || ""} (d:hh:mm)
          </span>
          
          {/* <InputText
            disabled = {true}
            autoComplete="off"
            style={{ width: "100%" }}
            defaultValue={taskData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.time || ""}
          /> */}
        </div>

        <div className="field col-12 md:col-12">
          <h6 style={{ marginBottom: "0.5em" }}>{t("Delivered Extension")}</h6>

          <span>
          {taskData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.deliveredTime || ""} (d:hh:mm)
          </span>

          {/* <InputText
             disabled = {true}
            autoComplete="off"
            style={{ width: "100%" }}
            defaultValue={taskData?.taskGenerals?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.deliveredTime || ""}
          /> */}
        </div>
      </div>
    </>
    : null
  );
};

export default SlaExtendedTime;
