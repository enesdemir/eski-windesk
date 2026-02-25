import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from "uuid";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import CustomSLACalendar from "@/components/CustomSLACalendar/CustomSLACalendar";
import CustomWorkflowStates from "@/components/CustomWorkflowStates/CustomWorkflowStates";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import { useUpdateSubSlaMutation } from "@/graphql/mutations/workorder/sla.mutation.hooks";
import useToast from "@/hooks/useToast";
import ApprovalWorkflowForm from "./ApprovalWorkflowForm";
import { Dropdown } from "primereact/dropdown";

interface Params {
  addDiaSubSLAForm: boolean;
  setAddDiaSubSLAForm: React.Dispatch<React.SetStateAction<boolean>>;
  editDiaSubSLAForm: boolean;
  setEditDiaSubSLAForm: React.Dispatch<React.SetStateAction<boolean>>;
  newItems: any[];
  setNewItems: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateSLA: any;
  selectedUpdateSubSLA: any;
  subSLARefetch: () => void;
}

const SubSLAForm = ({
  addDiaSubSLAForm,
  setAddDiaSubSLAForm,
  editDiaSubSLAForm,
  setEditDiaSubSLAForm,
  newItems,
  setNewItems,
  selectedUpdateSLA,
  selectedUpdateSubSLA,
  subSLARefetch,
}: Params) => {
  const [data, setData] = useState<any>(selectedUpdateSubSLA);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [showApprovalWorkflow, setShowApprovalWorkflow] = useState<boolean | undefined>(false);
  const [showApprovalWorkflowForm, setShowApprovalWorkflowForm] = useState<boolean>(false);
  const [showEscalationTime, setShowEscalationTime] = useState<boolean | undefined>(false);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const language = useAppSelector((state) => state.language.language);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const subSlaTypes = [
    { name: t("FXPP"), code: "FXPP" },
    { name: t("RSPP"), code: "RSPP" },
  ];

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    startState: yup.object().required(t("This field is required")).typeError(t("This field is required")),
    endState: yup.object().required(t("This field is required")).typeError(t("This field is required")),
    day: yup
      .number()
      .required(t("This field is required"))
      .max(365, t("This field accepts max 365"))
      .typeError(t("This field must be a number")),
    hour: yup
      .number()
      .required(t("This field is required"))
      .max(23, t("This field accepts max 23"))
      .typeError(t("This field must be a number")),
    minute: yup
      .number()
      .required(t("This field is required"))
      .max(59, t("This field accepts max 59"))
      .typeError(t("This field must be a number")),
    escalationDay: yup.number().max(365, t("This field accepts max 365")).typeError(t("This field must be a number")),
    escalationHour: yup.number().max(23, t("This field accepts max 23")).typeError(t("This field must be a number")),
    escalationMinute: yup.number().max(59, t("This field accepts max 59")).typeError(t("This field must be a number")),
    escalationSecond: yup.number().max(59, t("This field accepts max 59")).typeError(t("This field must be a number")),
    calendarOfSubSla: yup.object().required(t("This field is required")).typeError(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [updateSubSlaMutation, { data: subSLAUpdateData, loading: subSLAUpdateLoading, error: subSLAUpdateError }] =
    useUpdateSubSlaMutation();

  // const {
  //   data: approverData,
  //   loading: approverLoading,
  //   error,
  //   refetch: approverRefetch,
  // } = useSubSlaApproverQuery({
  //   variables: {
  //     subSlaId: selectedUpdateSubSLA?.id?.toString(),
  //   },
  // });

  // const newApproverData = (data: any) => {
  //   if (!data?.getSubSlaApprovers?.[0]?.parentOfSlas?.[0]?.subSla?.[0]?.subSlaApprover?.length) return [];
  //   let approvers = data?.getSubSlaApprovers?.[0]?.parentOfSlas?.[0]?.subSla?.[0]?.subSlaApprover;
  //   approvers = approvers.map((approver: any) => {
  //     return {
  //       id: approver?.id,
  //       name: approver?.name,
  //     };
  //   });

  //   return approvers;
  // };

  // const memorizedApproverData = useMemo(() => newApproverData(approverData), [approverData]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "time") {
          const [day, hour, minute] = data["time"].split(":").map(Number);
          setValue("day", day);
          setValue("hour", hour);
          setValue("minute", minute);
        } else if (key === "escalationTime") {
          const [escalationDay = 0, escalationHour = 0, escalationMinute = 0, escalationSecond = 0] = data?.[
            "escalationTime"
          ]
            ? data["escalationTime"].split(":").map(Number)
            : [];
          setValue("escalationDay", escalationDay);
          setValue("escalationHour", escalationHour);
          setValue("escalationMinute", escalationMinute);
          setValue("escalationSecond", escalationSecond);
        } else if (key === "hasEscalation") {
          setValue(key, data[key]);
          setShowEscalationTime(data[key]);
        } else if (key === "subSlaApprover") {
          if (data[key]?.length > 0) {
            setSelectedGroups(data[key]);
          }
        } else if (key === "canExtendTime") {
          setValue(key, data[key]);
          setShowApprovalWorkflow(data[key]);
        } else {
          setValue(key, data[key]);
          // if (memorizedApproverData.length > 0) {
          //   setSelectedGroups(memorizedApproverData);
          // }
        }
      });
  }, [data]);

  useEffect(() => {
    if (addDiaSubSLAForm === true) {
      setData(null);
      reset({
        name: "",
        startState: "",
        endState: "",
        calendarOfSubSla: "",
        subSlaType: "",
        day: 0,
        hour: 0,
        minute: 0,
        canExtendTime: false,
        hasEscalation: false,
        escalationDay: 0,
        escalationHour: 0,
        escalationMinute: 0,
        escalationSecond: 0,
      });
      setSelectedGroups([]);
      setShowApprovalWorkflow(false);
      setShowEscalationTime(false);
    }
  }, [addDiaSubSLAForm]);

  const onSubmit = async (data: any) => {
    let selectedGroupIds = selectedGroups.map((group) => group.id);
    selectedGroupIds = selectedGroupIds.map(String);

    if (addDiaSubSLAForm === true) {
      let newCheckItem: {
        name: string;
        startState: string;
        endState: string;
        time: string;
        calendarOfSubSla: string;
        canExtendTime: boolean;
        subSlaApprover: string[];
        hasEscalation?: boolean;
        escalationTime?: string;
        subSlaType?: string;
        updateKey?: string;
      } = {
        name: data?.name,
        startState: data?.startState,
        endState: data?.endState,
        time: `${data?.day.toString().padStart(3, "0")}:${data?.hour.toString().padStart(2, "0")}:${data?.minute
          .toString()
          .padStart(2, "0")}`,
        calendarOfSubSla: data?.calendarOfSubSla,
        subSlaType: data?.subSlaType,
        canExtendTime: data?.canExtendTime,
        subSlaApprover: selectedGroups,
        hasEscalation: data?.hasEscalation,
        escalationTime: data?.hasEscalation
          ? `${data?.escalationDay.toString().padStart(3, "0")}:${data?.escalationHour
              .toString()
              .padStart(2, "0")}:${data?.escalationMinute
              .toString()
              .padStart(2, "0")}:${data?.escalationSecond.toString().padStart(2, "0")}`
          : "000:00:00:00",
        updateKey: uuidv4(),
      };

      setNewItems((prevData: any) => [...prevData, newCheckItem]);
      setAddDiaSubSLAForm(false);
    } else {
      if (selectedUpdateSubSLA.id) {
        let updateSubSLA: any = {};
        updateSubSLA = {
          updateSubSlaInput: [
            {
              id: data?.id,
              name: data?.name,
              startState: data?.startState.id.toString(),
              endState: data?.endState.id.toString(),
              time: `${data?.day.toString().padStart(3, "0")}:${data?.hour.toString().padStart(2, "0")}:${data?.minute
                .toString()
                .padStart(2, "0")}`,
              calendarOfSubSla: data?.calendarOfSubSla.id.toString(),
              subSlaType: data?.subSlaType,
              canExtendTime: data?.canExtendTime,
              subSlaApprover: selectedGroupIds,
              hasEscalation: data?.hasEscalation,
              escalationTime: data?.hasEscalation
                ? `${data?.escalationDay.toString().padStart(3, "0")}:${data?.escalationHour
                    .toString()
                    .padStart(2, "0")}:${data?.escalationMinute
                    .toString()
                    .padStart(2, "0")}:${data?.escalationSecond.toString().padStart(2, "0")}`
                : "000:00:00:00",
            },
          ],
        };

        updateSubSlaMutation({ variables: updateSubSLA })
          .then((res: any) => {
            subSLARefetch();
            // approverRefetch();
            setEditDiaSubSLAForm(false);
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Sub SLA Updated"),
              life: 3000,
            });
          })
          .catch((error: any) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: error.response ? error.response.data.message : error.message,
            });
            setEditDiaSubSLAForm(false);
          });
      }

      if (newItems.length > 0) {
        let updatedCheckItem = newItems.map((item: any) => {
          if (item.updateKey === data.updateKey) {
            item.name = data?.name;
            item.startState = data?.startState;
            item.endState = data?.endState;
            item.time = `${data?.day.toString().padStart(3, "0")}:${data?.hour
              .toString()
              .padStart(2, "0")}:${data?.minute.toString().padStart(2, "0")}`;
            item.calendarOfSubSla = data?.calendarOfSubSla;
            item.subSlaType = data?.subSlaType;
            item.canExtendTime = data?.canExtendTime;
            item.subSlaApprover = selectedGroups;
            item.hasEscalation = data?.hasEscalation;
            item.escalationTime = data?.hasEscalation
              ? `${data?.escalationDay.toString().padStart(3, "0")}:${data?.escalationHour
                  .toString()
                  .padStart(2, "0")}:${data?.escalationMinute
                  .toString()
                  .padStart(2, "0")}:${data?.escalationSecond.toString().padStart(2, "0")}`
              : "000:00:00:00";
          }
          return item;
        });
        setNewItems(updatedCheckItem);
        setEditDiaSubSLAForm(false);
      }
    }
  };

  return (
    <form>
      <SignumGeneralDialog
        title={addDiaSubSLAForm === true ? t("Add Sub SLA") : editDiaSubSLAForm === true ? t("Edit Sub SLA") : ""}
        show={addDiaSubSLAForm === true ? addDiaSubSLAForm : editDiaSubSLAForm === true ? editDiaSubSLAForm : false}
        setShow={addDiaSubSLAForm ? setAddDiaSubSLAForm : setEditDiaSubSLAForm}
        dialogStyle={{ width: "40rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={subSLAUpdateLoading}
      >
          <div className="formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
              <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
                {t("Name")}
              </h5>
              <InputText
                id="ClientComponentFormNameInputText"
                placeholder={t("Enter Name")}
                className="required"
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
              />
              <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                {errors.name?.message}
              </p>
            </div>

            <div className="field col-12 md:col-12">
              <CustomWorkflowStates
                fieldLabel="Start State"
                name="startState"
                placeholder={t("Select Start State")}
                control={control}
                errors={errors}
                workSpaceId={defaultWorkSpace.id.toString()}
                workFlowId={selectedUpdateSLA?.parentOfWorkFlow?.[0]?.id.toString()}
                className="text-sm font-medium line-height-1"
                required="required"
                stateType="start"
              />
            </div>

            <div className="field col-12 md:col-12">
              <CustomWorkflowStates
                fieldLabel="End State"
                name="endState"
                placeholder={t("Select End State")}
                control={control}
                errors={errors}
                workSpaceId={defaultWorkSpace.id.toString()}
                workFlowId={selectedUpdateSLA?.parentOfWorkFlow?.[0]?.id.toString()}
                className="text-sm font-medium line-height-1"
                required="required"
                stateType="end"
              />
            </div>

            <div className="field col-12 md:col-12" id="SLACalendarBox">
              <CustomSLACalendar
                fieldLabel="SLA Calendar"
                name="calendarOfSubSla"
                placeholder={t("Select SLA Calendar")}
                control={control}
                errors={errors}
                required="required"
                className="text-sm font-medium line-height-1"
              />
            </div>

            <div className="field col-12 md:col-12">
              <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                {t("Type")}
              </h5>
              <Controller
                defaultValue={data?.category || ""}
                name="subSlaType"
                control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown
                      value={field.value}
                      options={subSlaTypes}
                      optionLabel="name"
                      optionValue="code"
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      placeholder={t("Select")}
                      style={{ width: "100%" }}
                      showClear
                      emptyMessage={t("No Data Found")}
                    />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.subSlaType?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                {t("Time-Day")}
              </h5>
              <div className="p-inputgroup ">
                <InputText
                  className="integrated-input"
                  autoComplete="off"
                  {...register("day")}
                  type="number"
                  min={0}
                  max={365}
                  defaultValue={0}
                  style={{ width: "100%" }}
                />
                <span className="p-inputgroup-addon"> {t("Day")} </span>
              </div>

              <p style={{ color: "red" }}>{errors.day?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                {t("Time-Hour")}
              </h5>
              <div className="p-inputgroup ">
                <InputText
                  className="integrated-input"
                  autoComplete="off"
                  {...register("hour")}
                  type="number"
                  min={0}
                  max={23}
                  defaultValue={0}
                  style={{ width: "100%" }}
                />
                <span className="p-inputgroup-addon"> {t("Hour")} </span>
              </div>

              <p style={{ color: "red" }}>{errors.hour?.message}</p>
            </div>

            <div className="field col-12 md:col-4">
              <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
                {t("Time-Minute")}
              </h5>
              <div className="p-inputgroup ">
                <InputText
                  className="integrated-input"
                  autoComplete="off"
                  {...register("minute")}
                  type="number"
                  min={0}
                  max={59}
                  defaultValue={0}
                  style={{ width: "100%" }}
                />
                <span className="p-inputgroup-addon">{t("Minute")}</span>
              </div>

              <p style={{ color: "red" }}>{errors.minute?.message}</p>
            </div>

            <div
              className={`field col-12 md:12 ${showEscalationTime && "escalation-container"}`}
              style={{
                padding: "1rem",
              }}
            >
              {/* Has Escalation Checkbox */}
              <div className="field">
                <div className="checkbox-container">
                  <label className="checkboxSLA">{t("Has Escalation")}</label>
                  <Controller
                    name="hasEscalation"
                    control={control}
                    render={({ field: props }) => (
                      <Checkbox
                        {...props}
                        checked={props.value}
                        onChange={(e) => {
                          props.onChange(e.target.checked);
                          setShowEscalationTime(e.target.checked);
                        }}
                      />
                    )}
                  />
                </div>
                <p style={{ color: "red" }}>{errors.hasEscalation?.message}</p>
              </div>

              {/* Zaman Seçenekleri (Aynı Satırda) */}
              {showEscalationTime && (
                <div className="grid">
                  <div className="field col-12 md:col-3">
                    <h5 className="field-title">{t("Time-Day")}</h5>
                    <div className="p-inputgroup">
                      <InputText
                        className="integrated-input"
                        autoComplete="off"
                        {...register("escalationDay")}
                        type="number"
                        min={0}
                        max={365}
                        defaultValue={0}
                        style={{ width: "100%" }}
                      />
                      <span className="p-inputgroup-addon">{t("d")}</span>
                    </div>
                    <p style={{ color: "red" }}>{errors.escalationDay?.message}</p>
                  </div>

                  <div className="field col-12 md:col-3">
                    <h5 className="field-title">{t("Time-Hour")}</h5>
                    <div className="p-inputgroup">
                      <InputText
                        className="integrated-input"
                        autoComplete="off"
                        {...register("escalationHour")}
                        type="number"
                        min={0}
                        max={23}
                        defaultValue={0}
                        style={{ width: "100%" }}
                      />
                      <span className="p-inputgroup-addon">{t("h")}</span>
                    </div>
                    <p style={{ color: "red" }}>{errors.escalationHour?.message}</p>
                  </div>

                  <div className="field col-12 md:col-3">
                    <h5 className="field-title">{t("Time-Minute")}</h5>
                    <div className="p-inputgroup">
                      <InputText
                        className="integrated-input"
                        autoComplete="off"
                        {...register("escalationMinute")}
                        type="number"
                        min={0}
                        max={59}
                        defaultValue={0}
                        style={{ width: "100%" }}
                      />
                      <span className="p-inputgroup-addon">{t("min")}</span>
                    </div>
                    <p style={{ color: "red" }}>{errors.escalationMinute?.message}</p>
                  </div>

                  <div className="field col-12 md:col-3">
                    <h5 className="field-title">{t("Time-Second")}</h5>
                    <div className="p-inputgroup">
                      <InputText
                        className="integrated-input"
                        autoComplete="off"
                        {...register("escalationSecond")}
                        type="number"
                        min={0}
                        max={59}
                        defaultValue={0}
                        style={{ width: "100%" }}
                      />
                      <span className="p-inputgroup-addon">{t("s")}</span>
                    </div>
                    <p style={{ color: "red" }}>{errors.escalationSecond?.message}</p>
                  </div>
                </div>
              )}
            </div>
{/* 
            <div className="field col-12 md:col-12">
              <div className="checkbox-container">
                <label className="checkboxSLA"> {t("Can Extend Time")} </label>
                <Controller
                  name="canExtendTime"
                  control={control}
                  render={({ field: props }) => (
                    <Checkbox
                      {...props}
                      checked={props.value}
                      onChange={(e) => {
                        props.onChange(e.target.checked);
                        setShowApprovalWorkflow(e.target.checked);
                      }}
                    />
                  )}
                />
              </div>
              <p style={{ color: "red" }}>{errors.canExtendTime?.message}</p>
            </div> */}

            {/* {showApprovalWorkflow && (
              <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
                <h3
                  className="text-base font-medium line-height-1 cursor-pointer text-cyan-400"
                  style={{ marginBottom: "0.5em" }}
                  id="ClientComponentFormNameTitle"
                  onClick={() => setShowApprovalWorkflowForm(true)}
                >
                  {selectedGroups.length > 0 ? t("Edit Approver") : t("Add Approver")}
                </h3>
              </div>
            )} */}

            {/* {showApprovalWorkflowForm && (
              <ApprovalWorkflowForm
                showApprovalWorkflowForm={showApprovalWorkflowForm}
                setShowApprovalWorkflowForm={setShowApprovalWorkflowForm}
                selectedGroups={selectedGroups}
                setSelectedGroups={setSelectedGroups}
              />
            )} */}
          </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default SubSLAForm;
