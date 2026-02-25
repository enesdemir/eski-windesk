import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useMemo, useState } from "react";
import { Control, Controller, FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import CustomWorkFlow from "../../../components/CustomWorkFlow/CustomWorkFlow";
import { SignumLoading } from "../../../components/SignumComponents";
// import { useGetSlaApproversQuery } from "../../../graphql/queries/workorder/slaCustom.queries.hooks";
import ApprovalWorkflowForm from "./ApprovalWorkflowForm";

interface Params {
  register?: UseFormRegister<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  control?: Control<FieldValues>;
  setValue?: any;
  selectedUpdateSLA: any;
  selectedGroups: any[];
  setSelectedGroups: React.Dispatch<React.SetStateAction<any[]>>;
}
const SLATab = ({
  register,
  control,
  errors,
  setValue,
  selectedUpdateSLA,
  selectedGroups,
  setSelectedGroups,
}: Params) => {
  const [data, setData] = useState<any>(selectedUpdateSLA);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [showApprovalWorkflow, setShowApprovalWorkflow] = useState<boolean | undefined>(false);
  const [showApprovalWorkflowForm, setShowApprovalWorkflowForm] = useState<boolean>(false);
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  // const {
  //   data: approverData,
  //   loading,
  //   error,
  // } = useGetSlaApproversQuery({
  //   variables: {
  //     slaId: selectedUpdateSLA?.id.toString(),
  //   },
  // });

  // const newApproverData = (data: any) => {

  //   if (!data?.getSlaApprovers?.length) return [];
  //   let approvers = data?.getSlaApprovers?.[0]?.parentOfSlas?.[0]?.slaApprover;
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
        if (key === "parentOfWorkFlow") {
          setValue(key, data[key]?.[0]?.id);
        } else if (key === "canExtendTime") {
          setValue(key, data[key]);
          setShowApprovalWorkflow(data[key]);
        } else if (key === "calendarOfSlaConnection") {
          setValue(key, data[key]?.edges?.[0]?.node?.id);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  return (
    <>
      <div className="formgrid grid" id="ClientComponentFormGrid">
        <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
          <h5
            className="text-sm font-medium line-height-1"
            style={{ marginBottom: "0.5em" }}
            id="ClientComponentFormNameTitle"
          >
            {t("Name")}
          </h5>
          <InputText
            className="required"
            id="ClientComponentFormNameInputText"
            autoComplete="off"
            {...(register?.("name") ?? {})}
            style={{ width: "100%" }}
            defaultValue={data?.name || ""}
          />
          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
            {errors?.name?.message}
          </p>
        </div>

        <div className="field col-12 md:col-12">
          <CustomWorkFlow
            fieldLabel="Workflow"
            name="parentOfWorkFlow"
            placeholder={t("Select Workflow")}
            control={control}
            errors={errors}
            workSpaceId={defaultWorkSpace.id}
            className="text-sm font-medium line-height-1"
            required="required"
          />
        </div>

        <div className="field col-12 md:col-12" id="ClientComponentFormInstallationDateBox">
          <label className="checkboxSLA"> {t("Is Active")} </label>
          <Controller
            name="isActive"
            control={control}
            render={({ field: props }) => (
              <Checkbox {...props} checked={props.value} onChange={(e) => props.onChange(e.target.checked)} />
            )}
          />
          <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
            {errors?.isActive?.message}
          </p>
        </div>

        {/* <div className="field col-12 md:col-12" id="ClientComponentFormInstallationDateBox">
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
          <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
            {errors?.canExtendTime?.message}
          </p>
        </div> */}

        {/* {showApprovalWorkflow && (
          <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
            <h3
              className="text-base font-medium line-height-1 cursor-pointer text-cyan-400"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
              onClick={() => setShowApprovalWorkflowForm(true)}
            >
              {selectedGroups?.length > 0 ? t("Edit Approver") : t("Add Approver")}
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
    </>
  );
};

export default SLATab;
