import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import { useLazyParams } from "@/hooks/useLazyParams";
import { yupResolver } from "@hookform/resolvers/yup";
import { RadioButton } from "primereact/radiobutton";
import React, { useState, useRef } from "react";
import { Calendar } from "primereact/calendar";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import useToast from "@/hooks/useToast";
import { useCreatePeriodMutation } from "@/graphql/mutations/site/addPeriod.mutation.hooks";
import { OwnerTable, OwnerTableRef } from "./OwnerTable";
import { OccupantTable, OccupantTableRef } from "./OccupantTable";
import { PeriodsTimeline } from "./PeriodsTimeline";
import moment from "moment";

export const PeriodsTable = ({ spaceId }: any) => {
  const { t } = useTranslation(["common"]);
  const { lazyParams, setLazyParams } = useLazyParams();
  const [data, setData] = useState<any>();
  const { toast } = useToast();

  const ownerTableRef = useRef<OwnerTableRef>(null);
  const occupantTableRef = useRef<OccupantTableRef>(null);

  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [periodType, setperiodType] = useState<string>("OWNER");
  const language = useAppSelector((state) => state.language.language);
  const [switchComponent, setSwitchComponent] = useState<boolean>(false);

  let periodTypes: any = [
    { name: t("OWNER PERIOD"), key: "owner" },
    { name: t("OCCUPANT PERIOD"), key: "occupant" },
  ];

  const schema = yup.object({
    startDate: yup.string().required(t("This field is required")),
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

  const today = new Date();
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

          ownerTableRef.current?.refetch();
          occupantTableRef.current?.refetch();
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });

      setAddDia(false);
    } else {
      console.log("edit period");
    }
  };

  return (
    <>
      <SignumToolbar
        handleAdd={() => setAddDia(true)}
        handleComponentSwitching={() => setSwitchComponent(!switchComponent)}
        switchComponent={switchComponent}
      />
      <div className="card">
        <div className="grid">
          <form id="ClientComponentForm">
            <SignumGeneralDialog
              show={addDia === true ? addDia : editDia === true ? editDia : false}
              onHide={() => {
                setAddDia(false);
                setEditDia(false);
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

          {switchComponent ? (
            <PeriodsTimeline spaceId={spaceId} />
          ) : (
            <>
              <div className="col-12 sm:col-6 md:col-6">
                <OwnerTable 
                  ref={ownerTableRef} 
                  spaceId={spaceId} 
                  onRefetchTables={() => {
                    ownerTableRef.current?.refetch();
                    occupantTableRef.current?.refetch();
                  }}
                />
              </div>
              <div className="col-12 sm:col-6 md:col-6">
                <OccupantTable 
                  ref={occupantTableRef} 
                  spaceId={spaceId} 
                  onRefetchTables={() => {
                    ownerTableRef.current?.refetch();
                    occupantTableRef.current?.refetch();
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};
