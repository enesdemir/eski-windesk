import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppDispatch, useAppSelector } from "@/app/hook";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import { setComponentStatus } from "@/features/componentStatus/componentStatusSlice";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import FacilityStructureService from "@/services/facilitystructure";
import TaskService from "@/services/tasks";
import CustomTaskLocation from "../../../WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import ComponentPage from "../../../WorkSpaces/WorkOrder/Task/components/FormMaterials/Components/ComponentPage";
import CustomWorkOrderTreeClassificationMultiple from "@/components/CustomWorkOrderTreeClassificationMultiple/CustomWorkOrderTreeClassificationMultiple";
import { convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import Translator from "@/components/Translater/Translater";
import AssignedGroup from "../../components/AssignedGroup/AssignedGroup";
import UserInfo from "../../components/UserInfo/UserInfo";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";
import "../../styles/Summary.css";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";
interface Params {
  taskData: any;
  isShow?: boolean;
  isClosedTask?: boolean;
  handleCloseTaskTab: () => void;
}

export const FaultTaskSummary = ({ taskData, isShow, isClosedTask, handleCloseTaskTab }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state: any) => state.auth);

  const [selectedSpace, setSelectedSpace] = useState({ id: "", labels: "" });

  const [rootCauseDescription, setRootCauseDescription] = useState("");
  const [showComponents, setShowComponents] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState({ id: "", name: "", tagNumber: "" });
  const [selectedFaultCategory, setSelectedFaultCategory] = useState("");
  const [selectedRootCause, setSelectedRootCause] = useState<string[]>([]);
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
        tagNumber: taskData?.requestedComponents?.tagNumber,
      });
    }

    if (taskData?.woCategory) {
      setValue("woCategory", taskData?.woCategory?.code);
      setSelectedFaultCategory(taskData?.woCategory?.code);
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

  useEffect(() => {
    if (selectedComponent?.id) {
      const temp: any = selectedComponent;
      if (temp.id) {
        getComponents(selectedComponent);
      } else {
        getComponents(selectedComponent);
      }
    }
  }, [selectedComponent]);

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
    let templatedBy: any = {};
    let dependedOn: any = {};
    let componentUpdateNode: any = {};
    let spaceUpdateNode: any = {};
    let woCategoryUpdateNode: any = {};
    let rootCauseUpdateNode: any = {};
    let rootCauseDescriptionUpdateNode: any = {};
    let updatedNodeArray: any = {};

    templatedBy = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "templatedBy",
      value: [taskData?.taskType],
    };

    dependedOn = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "depended_on",
      value: [taskData?.workflow?.id?.toString()],
    };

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

    componentUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "requestedComponents",
      value: [selectedComponent.id],
    };

    woCategoryUpdateNode = {
      label: ["Task"],
      identifier: taskData?.id?.toString(),
      variableName: "woCategory",
      value: [selectedFaultCategory],
    };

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

    updatedNodeArray = [
      templatedBy,
      dependedOn,
      spaceUpdateNode,
      componentUpdateNode,
      woCategoryUpdateNode,
      rootCauseUpdateNode,
      rootCauseDescriptionUpdateNode,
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
      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Work Order Type")}
        </h5>
        <InputText value={taskData?.workOrderType?.name} style={{ width: "100%" }} disabled />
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
          disabled
        />
      </div>
      <div className="field col-12 md:col-4" style={{ marginTop: "0.5em" }}>
        <CustomWorkOrderClassification
          fieldLabel="Fault Category"
          name="woCategory"
          placeholder={t("Select Fault Category")}
          control={control}
          errors={errors}
          classificationLabel="WoCategory"
          className="text-sm font-medium line-height-1"
          setSelectedFaultCategory={setSelectedFaultCategory}
          disabled={
            taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true
          }
        />
      </div>

      {/* <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Category")}
        </h5>
        <InputText value={taskData?.woCategory?.name} style={{ width: "100%" }} disabled />
      </div> */}

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Request Type")}
        </h5>
        <InputText value={taskData?.requestType?.name} style={{ width: "100%" }} disabled />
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
          showTime
          disabled
        />
      </div>

      <div className="field col-12 md:col-4">
        <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
          {t("Requested By")}
        </h5>
        <UserInfo userId={taskData?.requestedBy?.referenceId} />
      </div>

      <div className="field col-12 md:col-8">
        <CustomTaskLocation
          fieldLabel={t("Location")}
          className="text-sm"
          name="requestedSpaces"
          control={control}
          errors={errors}
          data={selectedSpace}
          setSelectedSpace={setSelectedSpace}
          disabled={
            isClosedTask ||
            (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
          }
          onlySpace={true}
          isEdit
        />
      </div>

      <div className="field col-12 md:col-4">
        <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
          {t("Component")}
        </h5>
        <div className="p-inputgroup">
          <span className="p-input-icon-right" style={{ width: "100%" }}>
            <i
              className="pi pi-times"
              onClick={() => {
                setSelectedComponent({ id: "", name: "", tagNumber: "" });
                setValue("requestedSpaces", "");
              }}
            />
            <InputText
              {...register("requestedComponents")}
              className="integrated-input"
              style={{ width: "100%" }}
              value={selectedComponent?.tagNumber}
              disabled={
                isClosedTask ||
                (taskData?.assignedUser
                  ? taskData?.assignedUser?.referenceId !== auth?.auth?.id
                    ? true
                    : false
                  : true)
              }
            />
          </span>
          <Button
            icon="pi pi-search"
            className="p-button"
            onClick={(event) => {
              event?.preventDefault();
              setShowComponents(true);
            }}
            disabled={
              isClosedTask ||
              (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
            }
          />
        </div>
        <p style={{ color: "red" }}>{errors.requestedComponents?.message}</p>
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
          {t("Priority")}
        </h5>
        <InputText value={taskData?.priority?.name} style={{ width: "100%" }} disabled />
      </div>

      <div className="field col-12 md:col-12">
        <div className="flex gap-2 align-items-center py-2">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          {customerCode === Customers.AlHakeem && <Translator text={taskDetail} setText={setTaskDetail} />}
        </div>
        <InputTextarea value={taskDetail} style={{ width: "100%" }} readOnly rows={7} className="text-gray-500" />
        {/* <InputTextarea value={taskData?.description} style={{ width: "100%" }} disabled rows={3} /> */}
      </div>

      <div className="field col-12 md:col-12">
        <CustomWorkOrderTreeClassificationMultiple
          taskType="Fault001"
          fieldLabel="Root Cause"
          name="rootCause"
          placeholder={t("Select")}
          control={control}
          errors={errors}
          data={selectedRootCause}
          classificationLabel="RootCause"
          className="required text-sm line-height-1"
          setCode={setSelectedRootCause}
          disabled={
            isClosedTask ||
            (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
          }
        />
      </div>

      <div className="field col-12 md:col-12">
        <div className="flex gap-2 align-items-center py-2">
          <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
            {t("Root Cause Description")}
          </h5>
        </div>
        <InputTextarea
          // value={taskData?.description}
          value={rootCauseDescription}
          onChange={(e) => setRootCauseDescription(e.target.value)}
          style={{ width: "100%" }}
          rows={7}
          disabled={
            isClosedTask ||
            (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
          }
        />
        {/* <InputTextarea value={taskData?.description} style={{ width: "100%" }} disabled rows={3} /> */}
      </div>

      {isShow !== false && (
        <div className="col-12 my-3" style={{ textAlign: "right" }}>
          <Button
            icon="pi pi-check"
            rounded
            severity="info"
            style={{ marginRight: "0.5em", width: "2.5rem", height: "2.5rem", backgroundColor: "#3B82F6" }}
            onClick={onSubmit}
            loading={loading}
            disabled={
              isClosedTask ||
              (taskData?.assignedUser ? (taskData?.assignedUser?.referenceId !== auth?.auth?.id ? true : false) : true)
            }
            title={t("Save")}
          />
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
