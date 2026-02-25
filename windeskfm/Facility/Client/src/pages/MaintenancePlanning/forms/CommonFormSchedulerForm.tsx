import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import moment from "moment";

interface Params {
  control: any;
  errors: any;
  columnStyle: any;
  labelStyle: any;
  categories: any;
  selectedCategory: any;
  setSelectedCategory: any;
  setValue: any; // Add this line
  startDateGeneral: any;
  endDateGeneral: any;
  selectedSchedulerData: any;
  editSchDia: any;
  startDateForMonths:Date;
  setStartDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
  endDateForMonths:Date;
  setEndDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
}
export const CommonFormSchedulerForm = ({
  control,
  errors,
  columnStyle,
  labelStyle,
  categories,
  selectedCategory,
  setSelectedCategory,
  setValue,
  startDateGeneral,
  endDateGeneral,
  selectedSchedulerData,
  editSchDia,
  startDateForMonths,
  setStartDateForMonths,
  endDateForMonths,
  setEndDateForMonths,
}: Params) => {
  const [startDateFlag, setStartDateFlag] = useState<any>();
  const { t } = useTranslation(["common"]);
  let language = localStorage.getItem("i18nextLng")?.toString();

  //! ------------------------------------------------------------- Setting up the Set Value from local variables
  useEffect(() => {
    if (editSchDia) {
      const dataItem = selectedSchedulerData;
      //!---------------------------------------------------------- Set Category
      if (dataItem?.recurrenceType && (dataItem?.recurrenceType === "DAILY" || dataItem?.recurrenceType === "WEEKLY")) {
        const selectedCategory = categories.find((category: { key: any }) => category.key === dataItem.recurrenceType);
        setSelectedCategory(selectedCategory); // Set the selected category in the local state
      } else if (!!dataItem?.monthlyOccurrence?.weekday) {
        setSelectedCategory(categories[3]); // Set the selected category in the local state
      } else {
        setSelectedCategory(categories[2]); // Set the selected category in the local state
      }
      //!---------------------------------------------------------- Set taskName
      setValue("taskName", dataItem.name ?? "");
      //!---------------------------------------------------------- Set startDate
      setValue("startDate", new Date(dataItem.startDate) ?? "");
      setStartDateForMonths(new Date(dataItem.startDate));
      //!---------------------------------------------------------- Set endDate
      setValue("endDate", new Date(dataItem.endDate));
      setEndDateForMonths(new Date(dataItem.endDate));
      //!---------------------------------------------------------- Set reminderValue
      setValue("reminderValue", dataItem.previewOccurrence?.value ?? "");
      //!---------------------------------------------------------- Set delayNoticeValue
      setValue("delayNoticeValue", dataItem.delayNotice.value ?? "");
    }
  }, [editSchDia, selectedSchedulerData]);
  startDateGeneral?.setHours(0);
  startDateGeneral?.setMinutes(0);
  startDateGeneral?.setSeconds(0);
  startDateGeneral?.setMilliseconds(0);
  // Assuming endDateGeneral is your Date object
  endDateGeneral?.setHours(23);
  endDateGeneral?.setMinutes(59);
  endDateGeneral?.setSeconds(59);
  endDateGeneral?.setMilliseconds(999);

  return (
    <>
      <div className="grid taskName">
        <div className="col-4 " style={columnStyle}>
          {/* --------------------------------------------------------Task Name */}

          <label style={labelStyle}>{t("Definition")}</label>
          <Controller
            name="taskName"
            control={control}
            render={({ field }) => (
              <InputText
                className="required"
                placeholder={t("Enter Definition")}
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  // handleNameInputChange(e);
                }}
              />
            )}
          />

          <p style={{ color: "red" }}>{errors.taskName?.message}</p>
        </div>
        {/* --------------------------------------------------------Start Date picker */}

        <div className="col-4" style={columnStyle}>
          <label htmlFor="Valid From" style={labelStyle}>
            {t("Valid From")}
          </label>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <Calendar
                className="right-side-flat"
                placeholder={t("Select")}
                inputClassName="integrated-input required"
                dateFormat="dd/mm/yy" // Use dateFormat prop to specify the date format
                value={field.value ? new Date(field.value) : null}
                onChange={(e: any) => {
                  field.onChange(e.value);
                  setStartDateFlag(e.value);
                  setStartDateForMonths(e.value);
                }}
                showIcon
                minDate={startDateGeneral ? new Date(startDateGeneral) : new Date()}
                maxDate={endDateGeneral ? new Date(endDateGeneral) : new Date()}
                locale={language}
              />
            )}
          />
          <p style={{ color: "red" }}>{errors?.startDate?.message}</p>
        </div>
        {/* --------------------------------------------------------End Date picker */}
        <div className="col-4" style={columnStyle}>
          <label htmlFor="Valid Until" style={labelStyle}>
            {t("Valid Until")}
          </label>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => {
              let minEndDate;

              if (selectedCategory?.key === "DAILY") {
                minEndDate = startDateFlag ? moment(startDateFlag).add(1, "day").toDate() : new Date();
              } else if (selectedCategory?.key === "WEEKLY") {
                minEndDate = startDateFlag ? moment(startDateFlag).add(7, "day").toDate() : new Date();
              } else if (selectedCategory?.key === "MONTHLYORDINAL") {
                minEndDate = startDateFlag ? moment(startDateFlag).add(1, "month").toDate() : new Date();
              } else if (selectedCategory?.key === "MONTHLYDAYWEEK") {
                minEndDate = startDateFlag ? moment(startDateFlag).add(1, "month").toDate() : new Date();
              }
              return (
                <>
                  <Calendar
                    className="right-side-flat"
                    placeholder={t("Select")}
                    inputClassName="integrated-input required"
                    dateFormat="dd/mm/yy"
                    value={field.value}
                    onChange={(e: any) => {
                      field.onChange(e.value);
                      setEndDateForMonths(e.value);
                    }}
                    showIcon
                    minDate={minEndDate}
                    maxDate={endDateGeneral ? endDateGeneral : new Date()}
                    locale={language}
                  />
                  <p style={{ color: "red" }}>{errors?.endDate?.message}</p>
                </>
              );
            }}
          />
        </div>
      </div>
      {/* ------------------------------------------------------------------------------------------END OF 1 LINE OF THE TAB */}
      {/* ------------------------------------------------------------------------------------------START OF 2 LINE OF THE TAB */}

      {/* ---------------------------------- daily/weekly/monthly*/}
      <div className="grid">
        <div className="col-4">
          <div className="flex-auto align-content-center ">
            <div className="flex-column align-items-center">
              <div className="mb-2">{t("Recurrence Period")}</div>
              <Controller
                name="categoriesView"
                control={control}
                render={({ field }) => {
                  return (
                    <Dropdown
                      className="w-full required"
                      value={selectedCategory}
                      options={categories}
                      optionLabel="name"
                      placeholder={t("Select Recurrence Period")}
                      onChange={(e) => {
                        field.onChange(e.value);
                        setSelectedCategory(e.value);
                        setValue("endDate", null);
                        setEndDateForMonths(new Date());
                      }}
                      emptyMessage={t("No Data Found")}
                    />
                  );
                }}
              />
            </div>
          </div>
        </div>
        {/* ----------------------------------------Reminder */}
        <div className="col-4">
          {" "}
          <div className="flex-column">
            <label className="flex justify-content-start mb-2">{t("Reminder") + " " + t("(Hours)")}</label>
            <div className="flex flex-row">
              <Controller
                name="reminderValue"
                control={control}
                defaultValue={24}
                render={({ field, fieldState }) => (
                  <>
                    <InputText
                      className="w-full required "
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      keyfilter="int"
                    />
                  </>
                )}
              ></Controller>
            </div>
          </div>
          <p style={{ color: "red" }}>{errors?.reminderValue?.message}</p>
        </div>

        {/* -------------------------------------------------delay notice */}
        <div className="col-4">
          <div className="flex-column">
            <label className="flex justify-content-start mb-2">{t("Delay Notice") + " " + t("(Hours)")}</label>
            <div className="flex flex-row">
              <Controller
                name="delayNoticeValue"
                control={control}
                defaultValue={"12"}
                render={({ field, fieldState }) => (
                  <>
                    <InputText
                      className="w-full required "
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      keyfilter="int"
                    />
                  </>
                )}
              ></Controller>{" "}
            </div>
          </div>
          <p style={{ color: "red" }}>{errors?.delayNoticeValue?.message}</p>
        </div>
      </div>
    </>
  );
};
