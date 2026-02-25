import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { SignumGeneralDialog } from "../../../components/SignumComponents";
import { useCreateSlaCalendarMutation } from "../../../graphql/mutations/workorder/slaCalendar.mutation.hooks";
import useToast from "../../../hooks/useToast";
import { Chips } from "primereact/chips";
import "../styles/slaCalendar.css";

interface Params {
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setSubmitted?: any;
  submitted?: any;
  slaCalendarRefetch: () => void;
}

export const SlaCalendarForm = ({ addDia, setAddDia, slaCalendarRefetch }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    description: yup.string(),
    // .max(256, t("This field accepts max 256 characters")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (addDia === true) {
      reset({
        name: "",
        description: "",
        tag: [],
      });
    }
  }, [addDia]);

  const [createSlaCalendarMutation, {loading: slaCalendarAddLoading}] = useCreateSlaCalendarMutation({
    variables: {
      createSlaCalendarInput: {
        name: "",
        description: "",
        tag: [],
      },
    },
  });

  const onSubmit = (data: any) => {
    let slaCalendarNode: any = {};
    slaCalendarNode = {
      createSlaCalendarInput: {
        name: data?.name,
        description: data?.description,
        tag: data?.tag,
      },
    };
    createSlaCalendarMutation({ variables: slaCalendarNode })
      .then((res) => {
        setAddDia(false);
        slaCalendarRefetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SLA Calendar Added"),
          life: 3000,
        });
      })
      .catch((err) => {
        // console.log(err, "ressss");

        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  return (
    <form>
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="mt-2"> {t("Add SLA Calendar")}</span>
          </div>
        )}
        show={addDia}
        setShow={setAddDia}
        onHide={() => {
          setAddDia(false);
        }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={slaCalendarAddLoading}
        // submitButtonDisabled={!checkCheckListSelection() || !checkSchedulerSelection()}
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
              //   defaultValue={data?.description || ""}
              rows={7}
            />
          </div>

          <div className="field col-12 sla-calendar-tag" id="SlaCalendarFormDescriptionCol">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Tag")}
            </h5>
            <Controller
              // defaultValue={data?.tag || []}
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
