import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { InputText } from "primereact/inputtext";
import { SelectButton } from "primereact/selectbutton";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/app/hook";
// import CustomChecklistType from "../../../components/CustomChecklistType/CustomChecklistType";
import { OHSTable } from "../components/OHSTable";
import "./ChecklistTab.scss";
import OHSMessageForm from "./OHSMessageForm";

interface Params {
  addDia: boolean;
  register?: any;
  errors?: any;
  control?: any;
  setValue?: any;
  reset?: any;
  selectedUpdateChecklist: any;
  selectedTimeType: string;
  setSelectedTimeType: React.Dispatch<React.SetStateAction<string>>;
  selectedStatus: boolean;
  setSelectedStatus: React.Dispatch<React.SetStateAction<boolean>>;
  OHSMessages: any;
  setOHSMessages: React.Dispatch<React.SetStateAction<any>>;
}
const ChecklistTab = ({
  addDia,
  register,
  control,
  errors,
  setValue,
  reset,
  selectedUpdateChecklist,
  selectedTimeType,
  setSelectedTimeType,
  selectedStatus,
  setSelectedStatus,
  OHSMessages,
  setOHSMessages,
}: Params) => {
  const [addDiaOHSMessageForm, setAddDiaOHSMessageForm] = useState<boolean>(false);
  const [editDiaOHSMessageForm, setEditDiaOHSMessageForm] = useState<boolean>(false);
  const [OHSMessagesLength, setOHSMessagesLength] = useState<number>(0);

  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);

  const timeTypes = [
    { name: t("Day"), value: "day" },
    { name: t("Hour"), value: "hour" },
  ];

  const statusTypes = [
    { name: t("Active"), value: true },
    { name: t("Passive"), value: false },
  ];

  const [data, setData] = useState<any>(selectedUpdateChecklist);

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  // const schema = yup.object({
  //   name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
  //   description: yup
  //     .string()
  //     .required(t("This field is required"))
  //     .max(256, t("This field accepts max 256 characters")),
  // });

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "validityStatus") {
          setValue(key, new Date(data[key]));
        } else if (key === "timeType") {
          setSelectedTimeType(data[key]);
        } else if (key === "isActive") {
          setSelectedStatus(data[key]);
          // }
          // else if (key === "checkListTypeConnection") {
          //   setValue("checkListType", data["checkListTypeConnection"]?.edges?.[0]?.node?.code);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  useEffect(() => {
    if (addDia === true) {
      reset({
        name: "",
        description: "",
        estimatedTime: "",
        timeType: "",
        validityStatus: "",
        versionNo: "",
      });
    }
  }, [addDia]);

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault(); // Tuşa basımı engelle
    }
  };

  return (
    <>
      <div className="formgrid grid" id="ClientComponentFormGrid">
        <div className="field col-12 md:col-4" id="ClientComponentFormNameBox">
          <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {t("Name")}
          </h5>
          <InputText
            id="ClientComponentFormNameInputText"
            className="required"
            autoComplete="off"
            {...register("name")}
            style={{ width: "100%" }}
            defaultValue={data?.name || ""}
          />
          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
            {errors.name?.message}
          </p>
        </div>

        <div className="field col-12 md:col-4" id="ClientComponentFormDescriptionBox">
          <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormDescriptionTitle">
            {t("Description")}
          </h5>
          <InputText
            id="ClientComponentFormDescriptionInputText"
            className="required"
            autoComplete="off"
            {...register("description")}
            style={{ width: "100%" }}
            defaultValue={data?.description || ""}
          />
          <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
            {errors.description?.message}
          </p>
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
            {t("Estimated Time")}
          </h5>
          <div className="p-inputgroup ">
            <InputText
              className="integrated-input required"
              autoComplete="off"
              {...register("estimatedTime")}
              type="number"
              min={0}
              style={{ width: "100%" }}
              defaultValue={data?.estimatedTime || ""}
              onKeyDown={handleKeyDown}
            />
            <SelectButton
              className="flex justify-content-center signum-select-button"
              optionLabel="name"
              value={selectedTimeType}
              onChange={(e) => setSelectedTimeType(e.value)}
              options={timeTypes}
              unselectable={false}
            />
          </div>

          <p style={{ color: "red" }}>{errors?.estimatedTime?.message}</p>
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
            {t("Validity Date")}
          </h5>
          <Controller
            name="validityStatus"
            control={control}
            render={({ field }) => (
              <Calendar
                inputClassName="integrated-input required"
                dateFormat="dd/mm/yy"
                value={field.value}
                showIcon
                style={{ width: "100%" }}
                minDate={today}
                showButtonBar
                locale={language}
                hideOnDateTimeSelect={true}
                onChange={(e) => {
                  field.onChange(e.value);
                }}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors.validityStatus?.message}</p>
        </div>

        <div className="field col-12 md:col-4">
          <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
            {t("Version No")}
          </h5>
          <InputText
            className="required"
            autoComplete="off"
            {...register("versionNo")}
            style={{ width: "100%" }}
            defaultValue={data?.versionNo || ""}
          />
          <p style={{ color: "red" }}>{errors.versionNo?.message}</p>
        </div>

        {/* haydarrr */}

        {/* <div className="field col-12 md:col-4">
          <CustomChecklistType
            fieldLabel="Checklist Type"
            name="checkListType"
            placeholder={t("Select Checklist Type")}
            control={control}
            errors={errors}
            className="text-sm font-medium line-height-1"
            required="required"
          />
        </div> */}

        {/* haydarrr */}

        <div className="field col-12 md:col-1"></div>

        <div className="field col-12 md:col-12 mt-3 flex justify-content-end flex-wrap">
          <SelectButton
            className="flex justify-content-center signum-select-button-status"
            optionLabel="name"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.value)}
            options={statusTypes}
            unselectable={false}
          />
        </div>

        <div className="field col-12 md:col-12 flex mt-2" id="RegulationButton">
          {OHSMessagesLength < 1 && OHSMessages.length < 1 && (
            <Button
              icon="pi pi-plus"
              className="p-button-rounded p-button-primary flex align-items-center justify-content-center"
              onClick={() => {
                setAddDiaOHSMessageForm(true);
              }}
              title={t("Create OHS Message")}
            />
          )}
          <div className="ml-2 font-bold flex align-items-center justify-content-center">{t("OHS Message")}</div>
        </div>
        
        <div className="field col-12 md:col-12" id="RegulationTable">
          <OHSTable
            newItems={data?.ohsMessages || []}
            setNewItems={setData}
            selectedUpdateChecklist={selectedUpdateChecklist}
            OHSMessages={OHSMessages}
            setOHSMessages={setOHSMessages}
            setOHSMessagesLength={setOHSMessagesLength}
            addDiaOHSMessageForm={addDiaOHSMessageForm}
            setAddDiaOHSMessageForm={setAddDiaOHSMessageForm}
            editDiaOHSMessageForm={editDiaOHSMessageForm}
            setEditDiaOHSMessageForm={setEditDiaOHSMessageForm}
          />
        </div>
      </div>
      {addDiaOHSMessageForm === true && (
        <OHSMessageForm
          addDiaOHSMessageForm={addDiaOHSMessageForm}
          setAddDiaOHSMessageForm={setAddDiaOHSMessageForm}
          editDiaOHSMessageForm={editDiaOHSMessageForm}
          setEditDiaOHSMessageForm={setEditDiaOHSMessageForm}
          setOHSMessages={setOHSMessages}
        />
      )}
    </>
  );
};

export default ChecklistTab;
