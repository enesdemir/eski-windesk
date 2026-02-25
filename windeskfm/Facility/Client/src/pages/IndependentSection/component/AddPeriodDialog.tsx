import { SignumGeneralDialog } from "@/components/SignumComponents";
import moment from "moment";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCreatePeriodMutation } from "@/graphql/mutations/site/addPeriod.mutation.hooks";
import useToast from "@/hooks/useToast";
import { RadioButton } from "primereact/radiobutton";
import { Calendar } from "primereact/calendar";
import { useAppSelector } from "@/app/hook";

export interface periodsDataType {
  spaceId?: string;
  addDia?: boolean;
  setAddDia?: (value: boolean) => void | undefined;
  editDia?: boolean;
  setEditDia?: (value: boolean) => void | undefined;
  onClose?: any;
}

export const AddPeriodDialog = ({ spaceId, addDia, setAddDia, editDia, setEditDia, onClose }: periodsDataType) => {
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const { toast } = useToast();
  const [periodType, setperiodType] = useState<string>("OWNER");
  const today = new Date();
  const language = useAppSelector((state) => state.language.language);

  let periodTypes: any = [
    { name: t("OWNER PERIOD"), key: "owner" },
    { name: t("OCCUPANT PERIOD"), key: "occupant" },
  ];

  const schema = yup.object({
    startDate: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
    periodType: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [createPeriodsMutation, { loading: addPeriodLoading }] = useCreatePeriodMutation();

  const onSubmit = async (data: any) => {
    if (editDia === false) {
      let newNode = {
        input: {
          startDate: moment(data.startDate).format("YYYY-MM-DD[T]HH:mm:ss"),
          periodType: data.periodType,
          spaceKey: spaceId,
        },
      };

      createPeriodsMutation({ variables: newNode })
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Period Created"),
            life: 3000,
          });
          onClose(true);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });

      setAddDia && setAddDia(false);
    } else {
      console.log("edit period");
    }
  };

  return (
    <div>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          show={addDia === true ? addDia : editDia === true ? editDia : false}
          onHide={() => {
            setAddDia && setAddDia(false);
            setEditDia && setEditDia(false);
            onClose && onClose();
          }}
          title={addDia ? t("Add Period") : t("Edit Period")}
          dialogStyle={{ width: "30vw" }}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
        >
          <div className="formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-6 md:col-12" id="ClientComponentFormNameBox">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Period Type")}</h5>
              <Controller
                control={control}
                name="periodType"
                defaultValue={data?.periodType || ""}
                render={({ field: { onChange, ...props } }) =>
                  periodTypes.map((option: any, index: any) => (
                    <span key={index} className="col-12 align-items-center pl-0 mt-2">
                      <RadioButton
                        key={index}
                        {...props}
                        onChange={(e) => {
                          setperiodType(e.value);
                          onChange(e.value);
                        }}
                        value={option.key}
                        checked={props.value === option.key}
                      />
                      <span className="ml-2">{option.name}</span>
                    </span>
                  ))
                }
              />
              <p style={{ color: "red" }}>{errors.periodType?.message}</p>
            </div>

            <div className="field col-6 md:col-12" id="ClientComponentFormInstallationDateBox">
              <h5
                className="text-sm font-medium line-height-1"
                style={{ marginBottom: "0.5em" }}
                id="ClientComponentFormInstallationDateTitle"
              >
                {t("Start Date")}
              </h5>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <Calendar
                    dateFormat="dd/mm/yy"
                    inputClassName="integrated-input required"
                    value={field.value}
                    showIcon
                    style={{ width: "100%" }}
                    minDate={today}
                    showTime={false}
                    showButtonBar
                    locale={language}
                    hideOnDateTimeSelect={true}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                  />
                )}
              />
              <p style={{ color: "red" }} id="ClientComponentFormInstallationDateErrorMsg">
                {errors.startDate?.message}
              </p>
            </div>
          </div>
        </SignumGeneralDialog>
      </form>
    </div>
  );
};
