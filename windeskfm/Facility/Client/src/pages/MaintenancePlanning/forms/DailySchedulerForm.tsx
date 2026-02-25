import { t } from "i18next";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { useEffect } from "react";
import { Controller } from "react-hook-form";

import "../styles/scheduler.scss";

let language = localStorage.getItem("i18nextLng")?.toString();
interface Params {
  officialDayOptions: any;
  weekendOptions: any;
  errors: any;
  control: any;
  selectedSchedulerData: any;
  editSchDia: any;
  setValue: any;
}
export const DailySchedulerForm = ({
  officialDayOptions,
  weekendOptions,
  errors,
  control,
  selectedSchedulerData,
  editSchDia,
  setValue,
}: Params) => {
  //! ------------------------------------------------------------- Setting up the Set Value from local variables
  useEffect(() => {
    if (editSchDia && selectedSchedulerData?.recurrenceType === "DAILY") {
      const dataItem = selectedSchedulerData; // Access the first element assuming it exists
      //!---------------------------------------------------------- Set startTimeD
      const [hour, minute] = dataItem.dailyOccurrence.time.split(":").map(Number);
      const startTimeD = new Date();
      startTimeD.setHours(hour);
      startTimeD.setMinutes(minute);
      setValue("startTimeD", startTimeD);
      //!---------------------------------------------------------- Weekend option setting
      const weekend = dataItem?.weekendOption;
      const selectedWeekendOption = weekendOptions.find((weekendOption: { key: any }) => weekendOption.key === weekend);
      setValue("officialDayOptionsD", selectedWeekendOption);
      //!---------------------------------------------------------- Holiday option setting
      const holiday = dataItem?.weekendOption;
      const selectedHolidayOption = officialDayOptions.find(
        (holidayOption: { key: any }) => holidayOption.key === holiday,
      );
      setValue("weekendOptionsD", selectedHolidayOption);
    }
  }, [editSchDia, selectedSchedulerData]);
  return (
    <>
      <div className="grid">
        {/* ------------------------------------- Work Order Open Time Daily */}
        <div className="col-4">
          <div className="flex flex-row ">
            <div className="flex-auto align-content-center">
              <label htmlFor="calendar-24h" className=" block mb-2 ">
                {t("Work Order Start Time")}
              </label>
              <div className="flex-auto">
                <Controller
                  name="startTimeD"
                  control={control}
                  defaultValue={null}
                  render={({ field }) => (
                    <Calendar
                      className="right-side-flat w-full"
                      inputClassName="integrated-input required"
                      placeholder={t("Select")}
                      id="calendar-24h"
                      locale={language}
                      value={field.value}
                      onChange={(e: any) => field.onChange(e.value)}
                      timeOnly
                      hourFormat="24"
                      showIcon
                    />
                  )}
                ></Controller>
              </div>
              <p style={{ color: "red" }}>{errors?.startTimeD?.message}</p>
            </div>
          </div>
        </div>
        {/* ----------------------------------Official Day Options Daily */}
        <div className="col-4">
          <label htmlFor="calendar-24h" className=" block mb-2 ">
            {t("Official Day Options")}
          </label>
          <Controller
            name="officialDayOptionsD"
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
          ></Controller>{" "}
          <p style={{ color: "red" }}>{errors?.officialDayOptionsD?.message}</p>
        </div>

        {/* ---------------------------------- Weekend Options Daily */}
        <div className="col-4">
          <label htmlFor="calendar-24h" className=" block mb-2 ">
            {t("Weekend Options")}
          </label>
          <Controller
            name="weekendOptionsD"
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
          <p style={{ color: "red" }}>{errors?.weekendOptionsD?.message}</p>
        </div>
      </div>
    </>
  );
};
