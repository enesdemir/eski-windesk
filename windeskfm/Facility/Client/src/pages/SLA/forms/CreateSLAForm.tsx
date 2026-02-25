import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../app/hook";
import CustomWorkFlow from "../../../components/CustomWorkFlow/CustomWorkFlow";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import { useCreateSlaMutation } from "../../../graphql/mutations/workorder/sla.mutation.hooks";
import useToast from "../../../hooks/useToast";
import ApprovalWorkflowForm from "./ApprovalWorkflowForm";
import "./SLAForm.scss";

interface Params {
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  SLARefetch: () => void;
}

const CreateSLAForm = ({
  addDia,
  setAddDia,
  SLARefetch,
}: Params) => {
  const [showApprovalWorkflow, setShowApprovalWorkflow] = useState<boolean | undefined>(false);
  const [showApprovalWorkflowForm, setShowApprovalWorkflowForm] = useState<boolean>(false);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const language = useAppSelector((state) => state.language.language);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    parentOfWorkFlow: yup.string().required(t("This field is required")),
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

  const [createSlaMutation, { data: SLACreateData, loading: SLACreateLoading, error: SLACreateError }] =
    useCreateSlaMutation();

  useEffect(() => {
    if (addDia === true) {
      reset({
        name: "",
        parentOfWorkFlow: "",
        isActive: true,
        // canExtendTime: false,
      });
      // setSelectedGroups([]);
    }
  }, [addDia]);

  const onSubmit = async (data: any) => {
    if (addDia === true) {
      let selectedGroupIds = selectedGroups.map((group) => group.id);

      selectedGroupIds = selectedGroupIds.map(String);

      let SLA: any = {};
      SLA = {
        createSlaInput: {
          name: data?.name,
          parentOfWorkFlow: data?.parentOfWorkFlow.toString(),
          isActive: data?.isActive,
          // canExtendTime: data?.canExtendTime,
          // slaApprover: selectedGroupIds,
          workSpaceId: defaultWorkSpace.id,
        },
      };

      createSlaMutation({ variables: SLA })
        .then((res) => {
          setAddDia(false);
          SLARefetch();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("SLA Created"),
            life: 3000,
          });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };

  return (
    <form>
      <SignumGeneralDialog
        title={addDia === true ? t("Add SLA") : ""}
        show={addDia === true ? addDia : false}
        setShow={setAddDia}
        dialogStyle={{ width: "40rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={SLACreateLoading}
      >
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
              {...register("name")}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.name?.message}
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
              {errors.isActive?.message}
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
              {errors.canExtendTime?.message}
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

export default CreateSLAForm;
