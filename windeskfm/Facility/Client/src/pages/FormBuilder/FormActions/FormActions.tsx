import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Toolbar } from "primereact/toolbar";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../hooks/useToast";
import FormTreeService from "../../../services/formTree";
import ActionCreateTaskForm from "./actionForms/CreateTask/ActionCreateTaskForm";

interface Params {
  showFormActions: boolean;
  setShowFormActions: React.Dispatch<React.SetStateAction<boolean>>;
  typeCode: string;
  formActionData: any;
}

function FormActions({ showFormActions, setShowFormActions, typeCode, formActionData }: Params) {
  const [actions, setActions] = useState([]);
  const [data, setData] = useState<any>();
  const [selectedActionCode, setSelectedActionCode] = useState(null);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [selectedNodeParams, setSelectedNodeParams] = useState<any>();

  const schema = yup.object({
    actionName: yup.string().required(t("This field is required.")),
    taskLocation: yup.string().required(t("This field is required.")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const getActions = async () => {
    await FormTreeService.findActions().then((res) => {
      let tempActions = res.data.map((actionItem: any) => ({
        code: actionItem.code,
        name: actionItem.name,
      }));
      console.log("tempActions", tempActions);

      setActions(tempActions);
    });
  };

  useEffect(() => {
    getActions();
  }, []);

  const onSubmit = (data: any) => {
    console.log(data);
    console.log(selectedNodeParams);

    let newNode: any = {};
    if (selectedActionCode === "Action001") {
      newNode = {
        typeCode: typeCode,
        actionCode: selectedActionCode,
        actionData: { taskLocation: selectedNodeParams },
      };
    }

    FormTreeService.createAction(newNode)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Form Action Created"),
          life: 3000,
        });
        setShowFormActions(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    console.log("newNode", newNode);
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowFormActions(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={handleSubmit(onSubmit)} autoFocus />
      </div>
    );
  };

  return (
    <form>
      <Dialog
        header={t("Form Actions")}
        visible={showFormActions}
        position={"right"}
        modal
        style={{ width: "25%", height: "100vh" }}
        // footer={renderFooterEdit()}
        onHide={() => setShowFormActions(false)}
        draggable={false}
        resizable={false}
        blockScroll={true}
      >
        <div className="field">
          <div className="formgrid grid mt-6">
            <div className="field col-12">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Action Name")}
              </h5>
              <Controller
                defaultValue={data?.actionName || ""}
                name="actionName"
                control={control}
                render={({ field }) => (
                  <div>
                    <Dropdown
                      value={field.value}
                      options={actions}
                      optionLabel="name"
                      optionValue="code"
                      onChange={(e) => {
                        field.onChange(e.value);
                        setSelectedActionCode(e.value);
                      }}
                      placeholder={t("Select Action")}
                      style={{ width: "100%" }}
                      showClear
                      emptyMessage={t("No Data Found")}

                    />
                  </div>
                )}
              />
              <p style={{ color: "red" }}>{errors.actionName?.message}</p>
            </div>

            {selectedActionCode === "Action001" && (
              <ActionCreateTaskForm
                control={control}
                register={register}
                errors={errors}
                data={data}
                setSelectedNodeParams={setSelectedNodeParams}
              />
            )}
          </div>
        </div>
        <Toolbar right={renderFooterEdit()} />
      </Dialog>
    </form>
  );
}

export default FormActions;
