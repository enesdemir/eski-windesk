import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import { Chips } from "primereact/chips";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { useUpdateSlaCalendarMutation } from "../../../graphql/mutations/workorder/slaCalendar.mutation.hooks";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  slaCalendarRefetch: () => void;
  selectedSlaCalendar: any;
  loading?: boolean;
}

const EditSlaCalendarForm = ({ editDia, setEditDia, slaCalendarRefetch, selectedSlaCalendar, loading }: Params) => {
  const [data, setData] = useState<any>(selectedSlaCalendar);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [updateSlaCalendarMutation, { loading: updateSlaCalendarLoading }] = useUpdateSlaCalendarMutation();

  const onSubmit = async (data: any) => {
    let updateSlaCalendar: any = {};
    updateSlaCalendar = {
      id: selectedSlaCalendar?.id,
      name: data?.name,
      description: data?.description,
      tag: data?.tag,
    };

    let params: any = {};

    params = {
      updateSlaCalendar: {
        ...updateSlaCalendar,
      },
    };

    updateSlaCalendarMutation({ variables: params })
      .then((res) => {
        setEditDia(false);
        slaCalendarRefetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("SLA Calendar Updated"),
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  return (
    <form>
      <SignumGeneralDialog
        title={editDia === true ? t("Edit SLA Calendar") : ""}
        show={editDia === true ? editDia : false}
        setShow={setEditDia}
        dialogStyle={{ width: "60rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={updateSlaCalendarLoading}
      >
        <div className="formgrid grid" id="SlaCalendarFormGrid">
          <div className="field col-12" id="SlaCalendarFormNameCol">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="SlaCalendarFormNameInputTitle">
              {t("Name")}
            </h5>
            <InputText
              id="SlaCalendarFormNameInputText"
              className="required"
              autoComplete="off"
              {...register("name")}
              style={{ width: "100%" }}
              defaultValue={data?.name || ""}
            />
            <p style={{ color: "red" }} id="SlaCalendarFormNameErrMsg">
              {errors.name?.message}
            </p>
          </div>

          <div className="field col-12" id="SlaCalendarFormDescriptionCol">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="SlaCalendarFormDescriptionInputTitle">
              {t("Description")}
            </h5>
            <InputTextarea
              id="SlaCalendarFormDescriptionInputText"
              autoComplete="off"
              {...register("description")}
              style={{ width: "100%" }}
              defaultValue={data?.description || ""}
              rows={7}
            />
          </div>

          <div className="field col-12 sla-calendar-tag" id="SlaCalendarFormDescriptionCol">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Tag")}
            </h5>
            <Controller
              defaultValue={data?.tag || []}
              name="tag"
              control={control}
              render={({ field }) => (
                <Chips
                  value={field.value}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  style={{ width: "100%" }}
                  placeholder={t("Press Enter to add tag")}
                  id="SlaCalendarTagChips"
                />
              )}
            />
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default EditSlaCalendarForm;
