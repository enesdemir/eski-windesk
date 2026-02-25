import { t } from "i18next";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
const language = localStorage.getItem("i18nextLng")?.toString();
interface Params {
  control: any;
  errors: any;
  DaysofMonth: any;
  monthsData: any;
  officialDayOptions: any;
  weekendOptions: any;
  selectedSchedulerData: any;
  editSchDia: any;
  setValue: any;
  startDateForMonths:Date;
  setStartDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
  endDateForMonths:Date;
  setEndDateForMonths: React.Dispatch<React.SetStateAction<Date>>;
}
export const MonthlyOrdinalSchedulerForm = ({
  control,
  errors,
  DaysofMonth,
  monthsData,
  officialDayOptions,
  weekendOptions,
  selectedSchedulerData,
  editSchDia,
  setValue,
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

  //! Caluclate the selectable months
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
    if (editSchDia && selectedSchedulerData?.recurrenceType === "MONTHLY") {
      const dataItem = selectedSchedulerData;
      //!---------------------------------------------------------- Set selectedDayofMonth
      const exactValue = dataItem?.monthlyOccurrence?.exact?.value;
      const selectedDayOfMonth = DaysofMonth.find((day: { code: any }) => day.code === exactValue);
      if (selectedDayOfMonth) {
        setValue("selectedDayofMonth", selectedDayOfMonth);
      }
      //!---------------------------------------------------------- Set selectedMonth
      const occurrenceMonths = dataItem.monthlyOccurrence.occurrenceMonth;
      const selectedMonths = monthsData
        .filter((month: { value: any }) => occurrenceMonths.includes(month.value))
        .map((month: { value: any }) => month.value);
      setValue("selectedMonth", selectedMonths);
      //!---------------------------------------------------------- Set Time
      const [hour, minute] = dataItem.monthlyOccurrence.timeString.split(":").map(Number);
      const startTimeM = new Date();
      startTimeM.setHours(hour);
      startTimeM.setMinutes(minute);
      setValue("startTimeM", startTimeM);
      //!---------------------------------------------------------- Weekend option setting
      const weekend = dataItem?.weekendOption;
      const selectedWeekendOption = weekendOptions.find((weekendOption: { key: any }) => weekendOption.key === weekend);
      setValue("officialDayOptionsM", selectedWeekendOption);
      //!---------------------------------------------------------- Holiday option setting
      const holiday = dataItem?.weekendOption;
      const selectedHolidayOption = officialDayOptions.find(
        (holidayOption: { key: any }) => holidayOption.key === holiday,
      );
      setValue("weekendOptionsM", selectedHolidayOption);
    }
  }, [editSchDia, selectedSchedulerData]);

  useEffect(() => {
    setValue("selectedMonth",[]);
  },[startDateForMonths,endDateForMonths]);

  return (
    <>
      <div className="grid">
        {/* ------------------------------------- Work Order Open Time Monthly */}
        <div className="col-4">
          <div className="flex flex-row ">
            <div className="flex-auto align-content-center">
              <label htmlFor="calendar-24h" className=" block mb-2 ">
                {t("Work Order Start Time")}
                {/* {t("Work Order Open Time")} */}
              </label>
              <div className="flex-auto">
                <Controller
                  name="startTimeM"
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
                      locale={language}
                      timeOnly
                      hourFormat="24"
                      showIcon
                    />
                  )}
                ></Controller>
              </div>
              <p style={{ color: "red" }}>{errors?.startTimeM?.message}</p>
            </div>
          </div>
        </div>
        {/* ------------------------------------- Ordinal Day of Month Monthly */}

        <div className="col-4">
          <div className="flex-column">
            <div className="mb-2 ">{t("Ordinal Day of Month")}</div>
            <Controller
              name="selectedDayofMonth"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  //optionValue="code"
                  optionLabel="name"
                  options={DaysofMonth}
                  //virtualScrollerOptions={{ itemSize: 38 }}
                  placeholder={t("Day")}
                  className="mr-2 w-full required"
                  emptyMessage={t("No Data Found")}
                />
              )}
            />
          </div>
          <p style={{ color: "red" }}>{errors?.selectedDayofMonth?.message}</p>
        </div>
        {/* ------------------------------------- Choose the month or months */}

        <div className="col-4">
          <label htmlFor="months" className="block mb-2">
            {t("Choose the month or months")}
          </label>

          <Controller
            name="selectedMonth"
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
                placeholder={t("Select Month or Months")}
                optionLabel="label"
                optionValue="value"
                maxSelectedLabels={6}
                selectedItemsLabel={field.value.length + " " + t("Months Selected")}
              />
            )}
          />

          <p style={{ color: "red" }}>{errors?.selectedMonth?.message}</p>
        </div>

        {/* ----------------------------------Official Day Options Monthly */}
        <div className="col-6 pt-0">
          <label className=" block mb-2 ">{t("Official Day Options")}</label>
          <Controller
            name="officialDayOptionsM"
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
          <p style={{ color: "red" }}>{errors?.officialDayOptionsM?.message}</p>
        </div>
        {/* ----------------------------------- Weekend Options Monthly */}
        <div className="col-6 pt-0">
          <label className=" block mb-2  ">{t("Weekend Options")}</label>
          <Controller
            name="weekendOptionsM"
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
          <p style={{ color: "red" }}>{errors?.weekendOptionsM?.message}</p>
        </div>
      </div>
    </>
  );
};
