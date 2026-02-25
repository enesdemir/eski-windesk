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
import FacilityStructureService from "@/services/facilitystructure";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../../WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import ComponentPage from "../../../WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import Translator from "@/components/Translater/Translater";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import { Button } from "primereact/button";
import CustomWorkOrderTreeClassificationMultiple from "@/components/CustomWorkOrderTreeClassificationMultiple/CustomWorkOrderTreeClassificationMultiple";
import AssignedGroup from "../../components/AssignedGroup/AssignedGroup";
import UserInfo from "../../components/UserInfo/UserInfo";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import "../../styles/Summary.css";

interface Params {
  taskData: any;
  isShow?: boolean;
  isClosedTask?: boolean;
}

export const AdditionalServiceSummary = ({ taskData, isShow, isClosedTask }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state: any) => state.auth);

  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: "" });
  const [showComponents, setShowComponents] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [selectedFaultCategory, setSelectedFaultCategory] = useState("");
  const [selectedRootCause, setSelectedRootCause] = useState<string[]>([]);
  const [rootCauseDescription, setRootCauseDescription] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  useEffect(() => {
    dispatch(setComponentStatus(""));
  }, []);

  useEffect(() => {
    if (taskData?.requestedSpaces) {
      let nodeParameters: any = {};
      nodeParameters = {
        label: taskData?.requestedSpaces?.referenceLabel || "",
        identifier: taskData?.requestedSpaces?.referenceId || "",
      };
      setValue("requestedSpaces", taskData?.requestedSpaces?.referenceId);
      setSelectedSpace({
        id: taskData?.requestedSpaces?.referenceId,
        labels: taskData?.requestedSpaces?.referenceLabel,
      });

      getLocations(nodeParameters);
    }
    if (taskData?.requestedComponents?.name) {
      setValue("requestedComponents", taskData?.requestedComponents?.name);
      setSelectedComponent({
        ...taskData?.requestedComponents,
        id: taskData?.requestedComponents?.referenceId,
      });
    }

    if (taskData?.woCategory) {
      setValue("woCategory", taskData?.woCategory?.code);
    }
    if (taskData?.rootCause) {
      let rootCause = taskData?.rootCause?.reduce((acc: { [key: string]: boolean }, current: { key: string }) => {
        acc[current.key] = true;
        return acc;
      }, {});
      setValue("rootCause", rootCause);
      let codes = taskData?.rootCause?.map((item: any) => item?.code);
      setSelectedRootCause(codes);
    }
    if (taskData?.rootCauseDescription) {
      setRootCauseDescription(taskData?.rootCauseDescription);
    }
  }, [taskData]);

  const getLocations = async (nodeParameters: any) => {
    await FacilityStructureService.nodeInfoById(nodeParameters)
      .then((res) => {
        setValue("requestedSpaces", res?.data?.properties?.key);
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

  const {
    register,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = () => {
    let rootCauseUpdateNode: any = {};
    let rootCauseDescriptionUpdateNode: any = {};
    let updatedNodeArray: any = {};

    rootCauseUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "rootCause",
      value: selectedRootCause,
    };

    rootCauseDescriptionUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "rootCauseDescription",
      value: rootCauseDescription,
    };

    updatedNodeArray = [rootCauseUpdateNode, rootCauseDescriptionUpdateNode];
    setLoading(true);

    TaskService.updateTask(updatedNodeArray)
      .then(async () => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Task updated successfully"),
          life: 3000,
        });
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  const [taskDetail, setTaskDetail] = useState("");

  useEffect(() => {
    setTaskDetail(taskData?.description);
  }, [taskData]);

  return (
    <div className="formgrid grid">
      {/* <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Work Order Type")}
        </h5>
        <InputText value={taskData?.workOrderType?.name} style={{ width: "100%" }} disabled />
      </div> */}

      <div className="field col-12 md:col-8">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Request Type")}
        </h5>
        <InputText value={taskData?.additionalSupportRequestType?.name} style={{ width: "100%" }} disabled />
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
          style={{ width: "100%" }}
          disabled
        />
      </div>

      {!taskData?.isIdentityCardTask && (
        <div className="field col-12 md:col-8">
          <CustomTaskLocation
            fieldLabel={t("Location")}
            className="text-sm"
            name="requestedSpaces"
            control={control}
            errors={errors}
            data={selectedSpace}
            setSelectedSpace={setSelectedSpace}
            disabled={true}
            onlySpace={true}
            isEdit
          />
        </div>
      )}

      {!taskData?.isIdentityCardTask && (
        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Appointment Date")}
          </h5>
          <Calendar
            dateFormat="dd/mm/yy"
            value={taskData?.appointmentDate !== null ? new Date(taskData?.appointmentDate) : undefined}
            style={{ width: "100%" }}
            disabled
          />
        </div>
      )}

      <div className="field col-12 md:col-8">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Requested By")}
        </h5>
        <UserInfo userId={taskData?.requestedBy?.referenceId} />
      </div>

      <div className="field col-12 md:col-12">
        {/* <InputTextarea value={taskData?.description} style={{ width: "100%" }} disabled rows={5} /> */}
        <div className="flex gap-2 align-items-center py-2">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          {customerCode === Customers.AlHakeem && <Translator text={taskDetail} setText={setTaskDetail} />}
        </div>
        <InputTextarea
          value={taskDetail}
          style={{ width: "100%" }}
          readOnly
          rows={7}
          className="text-gray-500"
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

      {!taskData?.isIdentityCardTask && (
        <div className="field col-12 md:col-4">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Priority")}
          </h5>
          <InputText value={taskData?.priority?.name} style={{ width: "100%" }} disabled />
        </div>
      )}

      {showComponents && (
        <ComponentPage
          showComponents={showComponents}
          setShowComponents={setShowComponents}
          selectedComponent={selectedComponent}
          setSelectedComponent={setSelectedComponent}
        />
      )}
    </div>
  );
};
