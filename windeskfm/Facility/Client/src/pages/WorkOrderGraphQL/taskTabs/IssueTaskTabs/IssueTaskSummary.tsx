import { yupResolver } from "@hookform/resolvers/yup";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import ComponentService from "@/services/components";
import { useAppDispatch, useAppSelector } from "@/app/hook";
import { setComponentStatus } from "@/features/componentStatus/componentStatusSlice";
import useToast from "@/hooks/useToast";
import FacilityStructureService from "@/services/facilitystructure";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import Translator from "@/components/Translater/Translater";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import { Button } from "primereact/button";
import TaskService from "@/services/tasks";
import AssignedGroup from "../../components/AssignedGroup/AssignedGroup";
import UserInfo from "../../components/UserInfo/UserInfo";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
import { Divider } from "primereact/divider";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import { MenuRole } from "@/Enums/User/user.enum";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { InputText } from "primereact/inputtext";
import ComponentPage from "../../../WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import "../../styles/Summary.css";

interface Params {
  taskData: any;
  isShow?: boolean;
  isClosedTask?: boolean;
  handleCloseTaskTab: () => void;
}

export const IssueTaskSummary = ({ taskData, isShow, isClosedTask, handleCloseTaskTab }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state: any) => state.auth);
  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: "" }); //note will be used for location after location problem is fixed

  const [showComponents, setShowComponents] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "" });
  const [rootCauseDescription, setRootCauseDescription] = useState<string>("");
  const [requestTypeKey, setRequestTypeKey] = useState("");
  const [codeRequestType, setCodeRequestType] = useState("");
  const [codePriority, setCodePriority] = useState("");
  const [loading, setLoading] = useState(false);
  const schema = yup.object({});
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;
  const sessionUserRoles = auth.auth.roles;
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const isDisabled =
    isClosedTask ||
    taskData?.assignedUser?.referenceId !== auth?.auth?.id ||
    !sessionUserRoles?.some((role: any) =>
      [MenuRole.Manager, MenuRole.HelpDeskUser, MenuRole.HelpDeskManager].includes(role),
    );

  const {
    register,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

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

    if (taskData?.priority) {
      setValue("priority", taskData?.priority?.code);
      setCodePriority(taskData?.priority?.code);
    }

    if (taskData?.rootCauseDescription) {
      setRootCauseDescription(taskData?.rootCauseDescription);
    }
    if (taskData?.issueRequestType) {
      setValue("requestType", taskData?.issueRequestType?.key);
      setRequestTypeKey(taskData?.issueRequestType?.key);
      setCodeRequestType(taskData?.issueRequestType?.code);
    }
  }, [taskData]);

  const getComponents = (selectedComponent: any) => {
    ComponentService.nodeInfo(selectedComponent.id)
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

  const onSubmit = () => {
    let rootCauseDescriptionUpdateNode: any = {};
    let requestTypeUpdateNode: any = {};
    let updatedNodeArray: any = {};
    let spaceUpdateNode: any = {};
    let componentUpdateNode: any = {};
    let priorityUpdateNode: any = {};

    spaceUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "requestedSpaces",
      value: [
        {
          id: selectedSpace.id,
          labels: selectedSpace?.labels,
        },
      ],
    };

    rootCauseDescriptionUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "rootCauseDescription",
      value: rootCauseDescription,
    };

    requestTypeUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "issueRequestType",
      value: codeRequestType,
    };

    componentUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "requestedComponents",
      value: [selectedComponent.id],
    };

    priorityUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "priority",
      value: codePriority,
    };

    updatedNodeArray = [
      componentUpdateNode,
      spaceUpdateNode,
      rootCauseDescriptionUpdateNode,
      requestTypeUpdateNode,
      ...(callCenterFlag ? [] : [priorityUpdateNode]),
    ];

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
        handleCloseTaskTab && handleCloseTaskTab();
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
      {/* <div className="field col-12 md:col-12">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Subject - Definition")}
        </h5>
        <InputText value={taskData?.issueRequestType?.name} style={{ width: "100%" }} disabled />
      </div> */}

      {/* <div className="field col-8 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Work Order Type")}
        </h5>
        <InputText value={taskData?.workOrderType?.name} style={{ width: "100%" }} disabled />
      </div> */}

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Requested By")}
        </h5>
        <UserInfo userId={taskData?.requestedBy?.referenceId} />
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

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Requested Date")}
        </h5>
        <Calendar
          dateFormat="dd/mm/yy"
          value={
            // new Date(taskData?.requestedDate)
            taskData?.requestedDate !== null
              ? convertToLocalDateTimeFromUTCForCalendar(taskData?.requestedDate, taskData?.timeZone)
              : undefined
          }
          style={{ width: "100%" }}
          showTime
          showSeconds
          disabled
        />
      </div>

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Appointment Date")}
        </h5>
        <Calendar
          dateFormat="dd/mm/yy"
          value={
            taskData?.appointmentDate !== null
              ? convertToLocalDateTimeFromUTCForCalendar(taskData?.appointmentDate, taskData?.timeZone)
              : undefined
          }
          style={{ width: "100%" }}
          showTime
          showSeconds
          disabled
        />
      </div>

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Created By")}
        </h5>
        <UserInfo userId={taskData?.createdBy?.referenceId} />
      </div>

      <div className="field col-12 md:col-12">
        {/* <InputTextarea value={taskData?.description} style={{ width: "100%" }} disabled rows={3} /> */}
        <div className="flex gap-2 align-items-center py-2">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          {customerCode === Customers.AlHakeem && <Translator text={taskDetail} setText={setTaskDetail} />}
        </div>
        <InputTextarea value={taskDetail} style={{ width: "100%" }} readOnly rows={7} className="text-gray-500" />
      </div>

      <Divider />
      {isShow !== false && (
        <>
          <div className="field col-12 md:col-6">
            {callCenterFlag ? (
              <>
                <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                  {t("Priority")}
                </h5>
                <InputText
                  value={taskData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.name || "-"}
                  style={{ width: "100%" }}
                  disabled={true}
                />
              </>
            ) : (
              <CustomWorkOrderClassification
                fieldLabel="Priority"
                name="priority"
                placeholder={t("Select Priority")}
                control={control}
                errors={errors}
                classificationLabel="Priority"
                className="text-sm font-medium line-height-1"
                disabled={isDisabled}
                setCode={setCodePriority}
              />
            )}
          </div>
          <div className="field col-12 md:col-5">
            <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
              {t("Status")}
            </h5>
            <InputText value={taskData?.currentState?.name} style={{ width: "100%" }} disabled={true} />
          </div>

          <div className="field col-12 md:col-1 mt-3" style={{ textAlign: "right" }}>
            <Button
              icon="pi pi-check"
              rounded
              severity="info"
              style={{ marginRight: "0.5em", width: "2.5rem", height: "2.5rem", backgroundColor: "#3B82F6" }}
              onClick={onSubmit}
              loading={loading}
              disabled={
                isClosedTask ||
                (taskData?.assignedUser
                  ? taskData?.assignedUser?.referenceId !== auth?.auth?.id
                    ? true
                    : false
                  : true)
              }
              title={t("Save")}
            />
          </div>
        </>
      )}

      <div className="field col-12 md:col-12">
        <CustomWorkOrderTreeClassification
          fieldLabel="Subject - Definition"
          name="requestType"
          placeholder={t("Select Request Type")}
          data={requestTypeKey}
          control={control}
          errors={errors}
          classificationLabel="IssueRequestType"
          className="required text-sm font-medium line-height-1"
          setCode={setCodeRequestType}
          onlyLeafSelect={true}
          disabled={
            !isClosedTask &&
            taskData?.currentState?.isRequestTypeEditable &&
            taskData?.assignedUser &&
            taskData?.assignedUser?.referenceId === auth?.auth?.id
              ? false
              : true
          }
        />
      </div>

      <div className="field col-12 md:col-12">
        <CustomTaskLocation
          fieldLabel={t("Location")}
          className="text-sm font-medium line-height-1"
          name="requestedSpaces"
          placeholder={t("Select Spaces")}
          control={control}
          errors={errors}
          data={selectedSpace}
          setSelectedSpace={setSelectedSpace}
          disabled={isDisabled}
          onlySpace={true}
          isEdit={selectedSpace?.id && selectedSpace?.labels?.length > 0 ? true : false}
        />
      </div>

      <div className="field col-12 md:col-12">
        <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
          {t("Component")}
        </h5>
        <div className="p-inputgroup">
          <span className="p-input-icon-right" style={{ width: "100%" }}>
            <i
              className="pi pi-times"
              onClick={() => {
                setSelectedComponent({ id: "", name: "" });
                setValue("requestedComponents", "");
              }}
            />
            <InputText
              {...register("requestedComponents")}
              className="integrated-input"
              style={{ width: "100%" }}
              value={selectedComponent?.name}
              disabled={
                isClosedTask ||
                !taskData?.assignedUser ||
                (taskData?.assignedUser && taskData?.assignedUser?.referenceId !== auth?.auth?.id)
                  ? true
                  : false
              }
            />
          </span>
          <Button
            icon="pi pi-search"
            className="p-button"
            onClick={(event) => {
              event?.preventDefault();
              isClosedTask ||
              !taskData?.assignedUser ||
              (taskData?.assignedUser && taskData?.assignedUser?.referenceId !== auth?.auth?.id)
                ? setShowComponents(false)
                : setShowComponents(true);
            }}
            disabled={
              isClosedTask ||
              !taskData?.assignedUser ||
              (taskData?.assignedUser && taskData?.assignedUser?.referenceId !== auth?.auth?.id)
                ? true
                : false
            }
          />
        </div>
        <p style={{ color: "red" }}>{errors.requestedComponents?.message}</p>
      </div>

      <div className="field col-12 md:col-12">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Request Closure Cause")}
        </h5>
        <InputText value={taskData?.rootCause?.[0]?.name} style={{ width: "100%" }} disabled={true} />
      </div>

      <div className="field col-12 md:col-12">
        <div className="flex gap-2 align-items-center py-2">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Request Closure Cause Description")}
          </h5>
        </div>
        <InputTextarea
          // value={taskData?.description}
          value={rootCauseDescription}
          onChange={(e) => setRootCauseDescription(e.target.value)}
          style={{ width: "100%" }}
          rows={7}
          disabled={
            isClosedTask
              ? true
              : taskData?.taskType == TaskType.Issue
                ? true
                : !taskData?.assignedUser
                  ? true
                  : taskData?.assignedUser && taskData?.assignedUser?.referenceId !== auth?.auth?.id
                    ? true
                    : false
            // isClosedTask ||
            // (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
          }
        />
        {/* <InputTextarea value={taskData?.description} style={{ width: "100%" }} disabled rows={3} /> */}
      </div>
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
