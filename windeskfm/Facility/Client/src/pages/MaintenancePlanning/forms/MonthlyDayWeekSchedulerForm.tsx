import { t } from "i18next";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";

let language = localStorage.getItem("i18nextLng")?.toString();

interface Params {
  control: any;
  errors: any;
  monthsData: any;
  officialDayOptions: any;
  weekendOptions: any;
  Occur1234Last: any;
  WeekDays: any;
  selectedSchedulerData: any;
  editSchDia: any;
  setValue: any;
  DaysofMonth: any;
  startDateForMonths:Date;
  setStartDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
  endDateForMonths:Date;
  setEndDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
}
export const MonthlyDayWeekSchedulerForm = ({
  control,
  errors,
  monthsData,
  officialDayOptions,
  weekendOptions,
  Occur1234Last,
  WeekDays,
  selectedSchedulerData,
  editSchDia,
  setValue,
  DaysofMonth,
  startDateForMonths,
  setStartDateForMonths,
  endDateForMonths,
  setEndDateForMonths,
}: Params) => {
  //! Get the start and end dates to get the months
  const startDateForMonth = new Date(startDateForMonths);
  const endDateForMonth = new Date(endDateForMonths);

  //! Get the start and end months for the selectable months

  const startYearForSelectable = startDateForMonth.getFullYear();
  const endYearForSelectable = endDateForMonth.getFullYear();
  const startMonthForSelectable = startDateForMonth.getMonth() + 1; // getMonth() returns 0-indexed month
  const endMonthForSelectable = endDateForMonth.getMonth() + 1;

  //! Calculate the selectable months
  const selectableMonths = useMemo(() => {
    let months: number[] = [];
    for (let year = startYearForSelectable; year <= endYearForSelectable; year++) {
      let start = year === startYearForSelectable ? startMonthForSelectable : 1;
      let end = year === endYearForSelectable ? endMonthForSelectable : 12;
      for (let month = start; month <= end; month++) {
        months.push(month);
      }
    }
    return monthsData.filter((month: { value: number; }) => months.includes(month.value));
  }, [startYearForSelectable, endYearForSelectable, startMonthForSelectable, endMonthForSelectable, monthsData]);
  //! ------------------------------------------------------------- Setting up the Set Value from local variables
  useEffect(() => {
    if (
      editSchDia &&
      selectedSchedulerData?.recurrenceType === "MONTHLY" &&
      selectedSchedulerData?.monthlyOccurrence?.weekday
    ) {
      const dataItem = selectedSchedulerData;
      //!---------------------------------------------------------- Set Time

      const [hour, minute] = dataItem.monthlyOccurrence.timeString.split(":").map(Number);
      const startTimeMDW = new Date();
      startTimeMDW.setHours(hour);
      startTimeMDW.setMinutes(minute);
      setValue("startTimeMDW", startTimeMDW);
      //!---------------------------------------------------------- Set Selected Month

      const occurrenceMonths = dataItem.monthlyOccurrence.occurrenceMonth;
      const selectedMonths = monthsData
        .filter((month: { value: any }) => occurrenceMonths.includes(month.value))
        .map((month: { value: any }) => month.value);
      setValue("selectedMonthDW", selectedMonths);
      //!---------------------------------------------------------- Set Selected Occurence Day
      const dayValue = dataItem.monthlyOccurrence.weekday.position;
      const selectedDayOfMonth = Occur1234Last.find((occur: { key: any }) => occur.key === dayValue);
      setValue("Occur1234Last", selectedDayOfMonth); // Set the key if found, otherwise set an empty string or appropriate default value

      //!---------------------------------------------------------- Set Selected WeekDay
      const dayV = dataItem.monthlyOccurrence.weekday.weekDay;
      const selectedWeekDayValue = WeekDays.find((day: { key: any }) => day.key === dayV);
      setValue("selectedWeekDays", selectedWeekDayValue);
      //!---------------------------------------------------------- Weekend option setting
      const weekend = dataItem?.weekendOption;
      const selectedWeekendOption = weekendOptions.find((weekendOption: { key: any }) => weekendOption.key === weekend);
      setValue("officialDayOptionsMDW", selectedWeekendOption);
      //!---------------------------------------------------------- Holiday option setting
      const holiday = dataItem?.weekendOption;
      const selectedHolidayOption = officialDayOptions.find(
        (holidayOption: { key: any }) => holidayOption.key === holiday,
      );
      setValue("weekendOptionsMDW", selectedHolidayOption);
    }
  }, [editSchDia, selectedSchedulerData, setValue]);
  useEffect(() => {
    setValue("selectedMonthDW",[]);
  },[startDateForMonths,endDateForMonths]);

  return (
    <>
      <div className="grid">
        {/* ------------------------------------- Work Order Open Time MonthlyW */}
        <div className="col-4 pb-0">
          <div className="flex flex-row ">
            <div className="flex-auto align-content-center">
              <label htmlFor="calendar-24h" className=" block mb-2 ">
                {t("Work Order Open Time")}
              </label>
              <div className="flex-auto">
                <Controller
                  name="startTimeMDW"
                  control={control}
                  render={({ field }) => (
                    <Calendar
                      className="right-side-flat w-full"
                      inputClassName="integrated-input required"
                      placeholder={t("Select")}
                      id="calendar-24h"
                      value={field.value || null}
                      onChange={(e: any) => field.onChange(e.value)}
                      timeOnly
                      hourFormat="24"
                      showIcon
                      locale={language}
                    />
                  )}
                />
              </div>
              <p style={{ color: "red" }}>{errors?.startTimeMDW?.message}</p>
            </div>
          </div>
        </div>
        {/* ------------------------------------- day of week Monthly */}
        <div className="col-4 pb-0 mb-0">
          <div className="mb-2 w-full">{t("Choose week and day")}</div>
          <div className="grid ">
            <div className="col-6 ">
              <Controller
                name="Occur1234Last"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    onChange={field.onChange}
                    options={Occur1234Last}
                    optionLabel="name"
                    placeholder={t("Week")}
                    className="w-full required"
                    emptyMessage={t("No Data Found")}
                  />
                )}
              ></Controller>
              <p style={{ color: "red" }}>{errors?.Occur1234Last?.message}</p>
            </div>
            <div className="col-6 ">
              <Controller
                name="selectedWeekDays"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    onChange={(e) => field.onChange(e.value)}
                    options={WeekDays}
                    optionLabel="name"
                    placeholder={t("Days")}
                    className="w-full required "
                    emptyMessage={t("No Data Found")}
                  />
                )}
              ></Controller>
              <p style={{ color: "red" }}>{errors?.selectedWeekDays?.message}</p>
            </div>
          </div>
        </div>
        {/* ------------------------------------- Choose the month or months */}

        <div className="col-4 pb-0">
          <div className="">
            <label htmlFor="months" className="block mb-2">
              {t("Choose the month or months")}
            </label>

            <Controller
              name="selectedMonthDW"
              control={control}
              defaultValue={[]}
              render={({ field }) => (
                <MultiSelect
                  className="required w-full"
                  id="months"
                  value={field.value || []} // Use a default value if field.value is undefined
                  options={selectableMonths.map((month: { name: string; value: any; }) => ({
                    label: month.name,
                    value: month.value,
                  }))}
                  onChange={(e) => field.onChange(e.value)}
                  placeholder={t("Select")}
                  optionLabel="label"
                  optionValue="value"
                  maxSelectedLabels={8}
                  selectedItemsLabel={field.value.length + " " + t("Months Selected")}
                />
              )}
            />
          </div>

          <p style={{ color: "red" }}>{errors?.selectedMonthDW?.message}</p>
        </div>

        {/* ----------------------------------Official Day Options Monthly */}
        <div className="col-6 pt-0">
          <label className=" block mb-2 ">{t("Official Day Options")}</label>
          <Controller
            name="officialDayOptionsMDW"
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
          <p style={{ color: "red" }}>{errors?.officialDayOptionsMDW?.message}</p>
        </div>
        {/* ----------------------------------- Weekend Options Monthly */}
        <div className="col-6 pt-0">
          <label className=" block mb-2 ">{t("Weekend Options")}</label>
          <Controller
            name="weekendOptionsMDW"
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
          <p style={{ color: "red" }}>{errors?.weekendOptionsMDW?.message}</p>
        </div>
      </div>
    </>
  );
};
