import { t } from "i18next";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { useEffect } from "react";
import { Controller } from "react-hook-form";

const language = localStorage.getItem("i18nextLng")?.toString();
interface Params {
  control: any;
  WeekDays: any;
  errors: any;
  officialDayOptions: any;
  weekendOptions: any;
  selectedSchedulerData: any;
  editSchDia: any;
  setValue: any;
}
export const WeeklySchedulerSupportForm = ({
  weekendOptions,
  control,
  WeekDays,
  errors,
  officialDayOptions,
  selectedSchedulerData,
  editSchDia,
  setValue,
}: Params) => {
  //! ------------------------------------------------------------- Setting up the Set Value from local variables
  useEffect(() => {
    if (selectedSchedulerData?.recurrenceType === "WEEKLY") {
      const dataItem = selectedSchedulerData;
      //!---------------------------------------------------------- Set startTimeW
      const [hour, minute] = dataItem.weeklyOccurrence.timeString.split(":").map(Number);
      const startTimeW = new Date();
      startTimeW.setHours(hour);
      startTimeW.setMinutes(minute);
      setValue("startTimeW", startTimeW);
      //!---------------------------------------------------------- Set weekdays
      const occurrenceDays = selectedSchedulerData.weeklyOccurrence.occurrenceDays;
      const selectedWeekdays = WeekDays.filter((weekDay: { name: string }) =>
        occurrenceDays.includes(weekDay.name.toUpperCase()),
      ).map((weekDay: { key: any }) => weekDay.key);
      setValue("weekdays", selectedWeekdays);
      //!---------------------------------------------------------- Weekend option setting
      const weekend = dataItem?.weekendOption;
      const selectedWeekendOption = weekendOptions.find((weekendOption: { key: any }) => weekendOption.key === weekend);
      setValue("officialDayOptionsW", selectedWeekendOption);
      //!---------------------------------------------------------- Holiday option setting
      const holiday = dataItem?.weekendOption;
      const selectedHolidayOption = officialDayOptions.find(
        (holidayOption: { key: any }) => holidayOption.key === holiday,
      );
      setValue("weekendOptionsW", selectedHolidayOption);
    }
  }, [editSchDia, selectedSchedulerData]);
  return (
    <>
      {" "}
      <div className="grid ">
        {/* ------------------------------------- Work Order Open Time Weekly */}
        <div className="col-3">
          <div className="flex flex-row ">
            <div className="flex-auto align-content-center">
              <label htmlFor="calendar-24h" className=" block mb-2 ">
                {t("Work Order Start Time")}
                {/* {t("Work Order Open Time")} */}
              </label>
              <div className="flex-auto">
                <Controller
                  name="startTimeW"
                  control={control}
                  defaultValue={null}
                  render={({ field }) => (
                    <Calendar
                      className="right-side-flat w-full"
                      inputClassName="integrated-input required"
                      placeholder={t("Select")}
                      id="calendar-24h"
                      value={field.value}
                      onChange={(e: any) => field.onChange(e.value)}
                      timeOnly
                      locale={language}
                      hourFormat="24"
                      showIcon
                    />
                  )}
                ></Controller>
              </div>
              <p style={{ color: "red" }}>{errors?.startTimeW?.message}</p>
            </div>
          </div>
        </div>
        {/* ------------------------------------ Weekly (Day Name of Week) */}
        <div className="col-3">
          <label htmlFor="weekdaysnote" className=" block mb-2 align-content-center">
            {t("Weekly (Day Name of Week)")}
          </label>
          <div className="flex flex-auto justify-content-center my-select">
            <Controller
              name="weekdays"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  className="required"
                  value={field.value}
                  options={WeekDays.map((weekDay: { name: any; key: any }) => ({
                    label: weekDay.name,
                    value: weekDay.key,
                  }))}
                  onChange={(e) => field.onChange(e.value)}
                  optionLabel="label"
                  optionValue="value"
                  placeholder={t("Select weekdays")}
                  style={{ width: "100%" }}
                />
              )}
            />
          </div>
          <p style={{ color: "red" }}>{errors?.weekdays?.message}</p>
        </div>
        {/* ----------------------------------Official Day Options Weekly */}
        <div className="col-3">
          <label className=" block mb-2 ">{t("Official Day Options")}</label>
          <Controller
            name="officialDayOptionsW"
            control={control}
            render={({ field }) => (
              <Dropdown
                value={field.value}
                onChange={(e) => field.onChange(e.value)}
                options={officialDayOptions}
                optionLabel="name"
                placeholder={t("Select")}
                className="w-full required"
                emptyMessage={t("No Data Found")}
              />
            )}
          ></Controller>
          <p style={{ color: "red" }}>{errors?.officialDayOptionsW?.message}</p>
        </div>
        {/* ----------------------------------- Weekend Options Weekly */}
        <div className="col-3">
          <label className=" block mb-2 ">{t("Weekend Options")}</label>
          <Controller
            name="weekendOptionsW"
            control={control}
            render={({ field }) => (
              <Dropdown
                value={field.value}
                onChange={(e) => field.onChange(e.value)}
                options={weekendOptions}
                optionLabel="name"
                placeholder={t("Select")}
                className="w-full required"
                emptyMessage={t("No Data Found")}
              />
            )}
          ></Controller>
          <p style={{ color: "red" }}>{errors?.weekendOptionsW?.message}</p>
        </div>
      </div>
    </>
  );
};
