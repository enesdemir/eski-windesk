import { yupResolver } from "@hookform/resolvers/yup";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppDispatch, useAppSelector } from "@/app/hook";
import { setComponentStatus } from "@/features/componentStatus/componentStatusSlice";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import Translator from "@/components/Translater/Translater";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import AssignedGroup from "../../components/AssignedGroup/AssignedGroup";
import UserInfo from "../../components/UserInfo/UserInfo";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import "../../styles/Summary.css";

interface Params {
  taskData: any;
}

export const MaterialRequestTaskSummary = ({ taskData }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state: any) => state.auth);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  useEffect(() => {
    dispatch(setComponentStatus(""));
  }, []);

  useEffect(() => {
    if (selectedComponent?.id) {
      const temp: any = selectedComponent?.id;
      if (temp.id) {
        getNodeInfoForUpdate(selectedComponent.id);
      } else {
        getNodeInfoForUpdate(selectedComponent);
      }
    }
  }, [selectedComponent]);
  const getNodeInfoForUpdate = (selectedComponentId: any) => {
    ComponentService.nodeInfo(selectedComponentId.id)
      .then(async (res) => {
        if (res?.data?.properties?.isActive) {
          dispatch(setComponentStatus("Active"));
        } else if (!res?.data?.properties?.isActive) {
          dispatch(setComponentStatus("Passive"));
        }
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const schema = yup.object({});

  const { setValue, register } = useForm({
    resolver: yupResolver(schema),
  });

  const [taskDetail, setTaskDetail] = useState("");

  useEffect(() => {
    setTaskDetail(taskData?.description);
  }, [taskData]);

  return (
    <>
      <div className="formgrid grid">
        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Work Order Type")}
          </h5>
          <InputText value={taskData?.workOrderType?.name} disabled style={{ width: "100%" }} />
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Requested By")}
          </h5>
          <UserInfo userId={taskData?.requestedBy?.referenceId} />
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Requested Date")}
          </h5>
          <Calendar
            dateFormat="dd/mm/yy"
            value={
              taskData?.requestedDate !== null
                ? convertToLocalDateTimeFromUTCForCalendar(taskData?.requestedDate, taskData?.timeZone)
                : undefined
            }
            disabled
            style={{ width: "100%" }}
          />
        </div>

        <div
          className="field col-12 md:col-4"
          title={
            taskData?.originatedBy?.id
              ? `WO-${taskData?.originatedBy?.id}-${taskData?.originatedBy?.name}`
              : `${taskData?.originatedByCheckList?.checkList?.name} - WO- ${taskData?.originatedByCheckList?.task?.id} ${taskData?.originatedByCheckList?.task?.name}`
          }
        >
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Related Work Order")}
          </h5>
          <InputText
            disabled
            value={`${taskData?.originatedBy?.taskCode}-${taskData?.originatedBy?.name} `}
            title={`${taskData?.originatedBy?.taskCode}-${taskData?.originatedBy?.name}`}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Assigned Group")}
          </h5>
          <AssignedGroup
            workspaceId={taskData?.workspace?.id}
            workspaceGroupId={taskData?.currentState?.selectedUserGroupId}
          />
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Assigned User")}
          </h5>
          <UserInfo userId={taskData?.assignedUser?.referenceId} />
        </div>

        <div className="field col-12 md:col-12">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          {customerCode === Customers.AlHakeem && <Translator text={taskDetail} setText={setTaskDetail} />}
          <InputTextarea
            value={taskDetail}
            style={{ width: "100%" }}
            readOnly
            rows={7}
            className="text-gray-500" />
        </div>
      </div>
    </>
  );
};
