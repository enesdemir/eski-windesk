import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import React from "react";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import * as yup from "yup";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";
import { useEvaluateSchedulerOccurrenceDatesLazyQuery } from "@/graphql/queries/workorder/schedulerOccurence.queries.hooks";
import { convertToUTCWithoutMutatingHours } from "../../../utils/timezone.utils";
import { CommonFormSchedulerForm } from "./CommonFormSchedulerForm";
import { DailySchedulerForm } from "./DailySchedulerForm";
import { MonthlyDayWeekSchedulerForm } from "./MonthlyDayWeekSchedulerForm";
import { MonthlyOrdinalSchedulerForm } from "./MonthlyOrdinalSchedulerForm";
import { WeeklySchedulerForm } from "./WeeklySchedulerForm";
import useToast from "@/hooks/useToast";
import "../styles/scheduler.scss";

interface Time {
  name: string;
  key: string;
}
interface Params {
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  visible: boolean;
  selectedSchedulerData: any;
  setSchedulerData: any;
  startDateGeneral: any;
  endDateGeneral: any;
  workspace: any;
  editSchDia: any;
  setEditSchDia: any;
  addDia: any;
  setAddDia: any;
  schedulerData?: any;
}
export const SchedulerForm = ({
  setVisible,
  setSubmitted,
  visible,
  selectedSchedulerData,
  setSchedulerData,
  workspace,
  startDateGeneral,
  endDateGeneral,
  editSchDia,
  setEditSchDia,
  addDia,
  setAddDia,
  schedulerData,
}: Params) => {
  //Maintenance Planning Scheduler Form
  const [occurenceMonth, setoccurenceMonth] = useState("");
  const [startDateForMonths, setStartDateForMonths] = useState<Date>(new Date());
  const [endDateForMonths, setEndDateForMonths] = useState<Date>(new Date());
  const [loadingButton, setLoadingButton] = useState<boolean>(false);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const Times: Time[] = [
    { name: t("Minutes"), key: "MINUTE" },
    { name: t("Hour"), key: "HOUR" },
    { name: t("Day"), key: "DAY" },
    { name: t("Month"), key: "MONTH" },
  ];
  const DaysofMonth = [
    { name: t("1st Day of Month"), code: "1" },
    { name: t("2nd Day of Month"), code: "2" },
    { name: t("3th Day of Month"), code: "3" },
    { name: t("4th Day of Month"), code: "4" },
    { name: t("5th Day of Month"), code: "5" },
    { name: t("6th Day of Month"), code: "6" },
    { name: t("7th Day of Month"), code: "7" },
    { name: t("8th Day of Month"), code: "8" },
    { name: t("9th Day of Month"), code: "9" },
    { name: t("10th Day of Month"), code: "10" },
    { name: t("11th Day of Month"), code: "11" },
    { name: t("12th Day of Month"), code: "12" },
    { name: t("13th Day of Month"), code: "13" },
    { name: t("14th Day of Month"), code: "14" },
    { name: t("15th Day of Month"), code: "15" },
    { name: t("16th Day of Month"), code: "16" },
    { name: t("17th Day of Month"), code: "17" },
    { name: t("18th Day of Month"), code: "18" },
    { name: t("19th Day of Month"), code: "19" },
    { name: t("20th Day of Month"), code: "20" },
    { name: t("21th Day of Month"), code: "21" },
    { name: t("22th Day of Month"), code: "22" },
    { name: t("23th Day of Month"), code: "23" },
    { name: t("24th Day of Month"), code: "24" },
    { name: t("25th Day of Month"), code: "25" },
    { name: t("26th Day of Month"), code: "26" },
    { name: t("27th Day of Month"), code: "27" },
    { name: t("28th Day of Month"), code: "28" },
    { name: t("Last 2nd Day of Month"), code: "last2" },
    { name: t("Last 1st Day of Month"), code: "last1" },
    { name: t("Last Day of Month"), code: "last" },
  ];
  const Occur1234Last = [
    { name: t("First"), key: "FIRST" },
    { name: t("Second"), key: "SECOND" },
    { name: t("Third"), key: "THIRD" },
    { name: t("Fourth"), key: "FOURTH" },
    { name: t("Last"), key: "LAST" },
  ];
  const WeekDays = [
    { name: t("Monday"), key: "MONDAY" },
    { name: t("Tuesday"), key: "TUESDAY" },
    { name: t("Wednesday"), key: "WEDNESDAY" },
    { name: t("Thursday"), key: "THURSDAY" },
    { name: t("Friday"), key: "FRIDAY" },
    { name: t("Saturday"), key: "SATURDAY" },
    { name: t("Sunday"), key: "SUNDAY" },
  ];
  const categories = [
    { name: t("Daily"), key: "DAILY" },
    { name: t("Weekly (Day Name of Week)"), key: "WEEKLY" },
    { name: t("Monthly (Ordinal Day of Month)"), key: "MONTHLYORDINAL" },
    { name: t("Monthly (Day of Week)"), key: "MONTHLYDAYWEEK" },
  ];
  const [selectedCategory, setSelectedCategory] = useState<any>(categories[0]);
  //const [selectedCategory, setSelectedCategory] = useState<any>(null);

  const officialDayOptions = [
    { name: t("Don't open work orders"), key: "DO_NOT_OCCUR" },
    { name: t("Open work orders next business day"), key: "NEXT_BUSINESS_DAY" },
    { name: t("Ignore"), key: "IGNORE" },
  ];

  const weekendOptions = [
    { name: t("Don't open work orders"), key: "DO_NOT_OCCUR" },
    { name: t("Open work orders next business day"), key: "NEXT_BUSINESS_DAY" },
    { name: t("Ignore"), key: "IGNORE" },
  ];
  const monthsData = [
    { id: "months1", name: t("January"), value: 1 },
    { id: "months2", name: t("February"), value: 2 },
    { id: "months3", name: t("March"), value: 3 },
    { id: "months4", name: t("April"), value: 4 },
    { id: "months5", name: t("May"), value: 5 },
    { id: "months6", name: t("June"), value: 6 },
    { id: "months7", name: t("July"), value: 7 },
    { id: "months8", name: t("August"), value: 8 },
    { id: "months9", name: t("September"), value: 9 },
    { id: "months10", name: t("October"), value: 10 },
    { id: "months11", name: t("November"), value: 11 },
    { id: "months12", name: t("December"), value: 12 },
  ];

  const schema = yup.object({
    //!--------------------------------Task Name----------------------
    taskName: yup.string().required(t("This field is required")),
    //!--------------------------------Start Date----------------------
    startDate: yup
      .date()
      .min(new Date(new Date().setHours(0, 0, 0, 0)), t("Cannot be earlier than today"))
      .nullable()
      .required(t("This field is required")),
    //!--------------------------------End Date----------------------
    endDate: yup.date().when("startDate", {
      is: (startDate: undefined) => startDate !== undefined, // Check if startDate is not undefined
      then: yup
        .date()
        .nullable()
        .required(t("This field is required"))
        .min(yup.ref("startDate"), t("Cannot be earlier than the start date")),
      otherwise: yup.date(),
    }),
    //!---------------------------------------------------------------DAILY-------------------------------------------
    //!--------------------------------Daily Start Time----------------------
    startTimeD:
      selectedCategory?.key === "DAILY"
        ? yup.date().required(t("This field is required")).typeError(t("This field is required"))
        : yup.mixed().notRequired(),
    //!-------------------------------- Daily officialDayOptionsD----------------------
    officialDayOptionsD:
      selectedCategory?.key === "DAILY" ? yup.mixed().required(t("This field is required")) : yup.mixed().notRequired(),
    //!-------------------------------- Daily weekendOptionsD----------------------
    weekendOptionsD:
      selectedCategory?.key === "DAILY" ? yup.mixed().required(t("This field is required")) : yup.mixed().notRequired(),
    //!---------------------------------------------------------------WEEKLY-------------------------------------------
    //!--------------------------------Weekly Start Time----------------------
    startTimeW:
      selectedCategory?.key === "WEEKLY" ? yup.date().required(t("This field is required")) : yup.mixed().notRequired(),
    //!--------------------------------Week days for Weekly----------------------
    weekdays:
      selectedCategory?.key === "WEEKLY"
        ? yup.array().required(t("This field is required")).min(1, t("Please select at least one weekday"))
        : yup.mixed().notRequired(),
    //!-------------------------------- Weekly officialDayOptionsD----------------------
    officialDayOptionsW:
      selectedCategory?.key === "WEEKLY"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!-------------------------------- Weekly weekendOptionsD----------------------
    weekendOptionsW:
      selectedCategory?.key === "WEEKLY"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!---------------------------------------------------------------MONTHLY-------------------------------------------
    //!--------------------------------MONTHLYORDINAL Start Time----------------------
    startTimeM:
      selectedCategory?.key === "MONTHLYORDINAL"
        ? yup.date().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!--------------------------------selectedDayofMonth MONTHLYORDINAL----------------------
    selectedDayofMonth:
      selectedCategory?.key === "MONTHLYORDINAL"
        ? yup.mixed().required(t("Please select at least one month"))
        : yup.mixed().notRequired(),

    //!--------------------------------Months for MONTHLYORDINAL----------------------
    selectedMonth:
      selectedCategory?.key === "MONTHLYORDINAL"
        ? yup
            .array()
            .of(yup.string()) // Assuming the values are strings
            .required(t("Please select at least one month"))
            .min(1, t("Please select at least one month"))
        : yup.mixed().notRequired(),
    //!-------------------------------- MONTHLYORDINAL officialDayOptionsM----------------------
    officialDayOptionsM:
      selectedCategory?.key === "MONTHLYORDINAL"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!-------------------------------- MONTHLYORDINAL weekendOptionsM----------------------
    weekendOptionsM:
      selectedCategory?.key === "MONTHLYORDINAL"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!--------------------------------MONTHLYDAYWEEK Start Time----------------------
    startTimeMDW:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup.date().required(t("This field is required"))
        : yup.mixed().notRequired(),

    //!--------------------------------Months for MONTHLYDAYWEEK----------------------
    selectedMonthDW:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup
            .array()
            .of(yup.string()) // Assuming the values are strings
            .required(t("Please select at least one month"))
            .min(1, t("Please select at least one month"))
        : yup.mixed().notRequired(),
    //!-------------------------------- MONTHLYDAYWEEK officialDayOptionsD----------------------
    officialDayOptionsMDW:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!-------------------------------- MONTHLYDAYWEEK weekendOptionsD----------------------
    weekendOptionsMDW:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),

    //!----------------------------------------------------------------
    selectedWeekDays:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    Occur1234Last:
      selectedCategory?.key === "MONTHLYDAYWEEK"
        ? yup.mixed().required(t("This field is required"))
        : yup.mixed().notRequired(),
    //!-------------------------------------------------Reminder Value----------------------
    // reminderValue: yup
    //   .string()
    //   .required(t("Field is required"))
    //   .matches(/^\d+$/, t("Value must be a positive integer")),

    //!------------------------------------------------Delay Notice Value----------------------
    // delayNoticeValue: yup
    //   .string()
    //   .required(t("Field is required"))
    //   .matches(/^\d+$/, t("Value must be a positive integer")),

    //-----------------------------------------------------------------------------------
  });

  const showSuccess = () => {
    toast?.current?.show({ severity: "success", summary: t("Success"), detail: t("Success"), life: 3000 });
  };
  const showError = () => {
    toast.current.show({ severity: "error", summary: t("Error"), detail: t("Recheck inputs"), life: 3000 });
    setLoadingButton(false);
  };

  const resetComponent = () => {
    reset({
      taskName: "",
      startDate: null,
      endDate: null,
      categoriesView: null,
      oneTimeDate: new Date(),
      dailyDate: new Date(),
      dailyOccurrence: null,
      occurrenceDays: null,
      selectedDayofMonth: null,
      Occur1234Last: null,
      selectedWeekDays: null,
      previewTaskValue: null,
      previewTaskTime: Times[0],
      previewNotifyWith_MAIL: null,
      previewNotifyWith_IM: null,
      sendNotifyValue: null,
      sendNotifyWith_MAIL: null,
      sendNotifyWith_IM: null,
      thenSendNotifyValue: null,
      thenSendNotifyWith_MAIL: null,
      thenSendNotifyWith_IM: null,
    });

    setSelectedCategory(categories[0]);
    setoccurenceMonth("");
  };

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const columnStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
  };

  const labelStyle: React.CSSProperties = {
    marginBottom: "8px", // Adjust the spacing
  };
  useEffect(() => {
    setValue("startDate", null);
  }, []);
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    setValue("endDate", null);
  }, []);
  const onSubmit = async (data: any) => {
    setLoadingButton(true);
    let newNode: any = {};
    newNode = {
      uid: editSchDia ? selectedSchedulerData.uid : uuidv4(),
      name: data?.taskName,
      recurrenceType:
        selectedCategory?.key === "MONTHLYORDINAL" || selectedCategory?.key === "MONTHLYDAYWEEK"
          ? "MONTHLY"
          : selectedCategory?.key.toUpperCase(),
    };

    newNode["previewOccurrence"] = {
      //back need to understand by the reminder value as preview occurence
      value: ~~data.reminderValue,
      unit: "HOUR",
    };
    newNode["delayNotice"] = {
      value: ~~data.delayNoticeValue,
      unit: "HOUR",
    };

    if (data.startDate) {
      const startDateISO = convertToUTCWithoutMutatingHours(data.startDate);
      newNode.startDate = startDateISO;
    }
    if (data.endDate) {
      const endDateISO = convertToUTCWithoutMutatingHours(data.endDate);
      newNode.endDate = endDateISO;
    }
    if (selectedCategory?.key === "DAILY") {
      const daily = new Date(data.startTimeD);
      const dailyDateHours = daily.getHours().toString();
      const dailyDateMin = daily.getMinutes().toString();
      const dailyDateISO = dailyDateHours + ":" + dailyDateMin;
      newNode.holidayOption = data.officialDayOptionsD.key;
      newNode.weekendOption = data.weekendOptionsD.key;
      newNode["dailyOccurrence"] = {
        time: dailyDateISO,
        // holidayOption: data.officialDayOptionsD.key,
        // weekendOption: data.weekendOptionsD.key,
      };
    } else if (selectedCategory?.key === "WEEKLY") {
      const weekly = new Date(data.startTimeW);
      const weeklyDateHours = weekly.getHours().toString();
      const weeklyDateMin = weekly.getMinutes().toString();
      const weeklyDateISO = weeklyDateHours + ":" + weeklyDateMin;

      newNode["weeklyOccurrence"] = {
        occurrenceDays: data.weekdays,
        timeString: weeklyDateISO,
        // holidayOption: data.officialDayOptionsW.key,
        // weekendOption: data.weekendOptionsW.key,
      };
      newNode.holidayOption = data.officialDayOptionsW.key;
      newNode.weekendOption = data.weekendOptionsW.key;
    } else if (selectedCategory?.key === "MONTHLYORDINAL") {
      const monthly = new Date(data.startTimeM);
      const monthlyDateHours = monthly.getHours().toString();
      const monthlyDateMin = monthly.getMinutes().toString();
      const monthlyDateISO = monthlyDateHours + ":" + monthlyDateMin;
      newNode.holidayOption = data.officialDayOptionsM.key;
      newNode.weekendOption = data.weekendOptionsM.key;
      newNode["monthlyOccurrence"] = {
        timeString: monthlyDateISO,
        occurrenceMonth: data.selectedMonth.map((month: string) => parseInt(month, 10)),
        // holidayOption: data.officialDayOptionsM.key,
        // weekendOption: data.weekendOptionsM.key,
      };

      if (selectedCategory?.key === "MONTHLYORDINAL") {
        newNode["monthlyOccurrence"] = {
          ...newNode["monthlyOccurrence"],
          exact: {
            value: data.selectedDayofMonth?.code,
          },
        };
      }
    } else if (selectedCategory?.key === "MONTHLYDAYWEEK") {
      const monthly = new Date(data.startTimeMDW);
      const monthlyDateHours = monthly.getHours().toString();
      const monthlyDateMin = monthly.getMinutes().toString();
      const monthlyDateISO = monthlyDateHours + ":" + monthlyDateMin;
      newNode.holidayOption = data.officialDayOptionsMDW.key;
      newNode.weekendOption = data.weekendOptionsMDW.key;
      newNode["monthlyOccurrence"] = {
        timeString: monthlyDateISO,
        occurrenceMonth: data.selectedMonthDW.map((month: string) => parseInt(month, 10)),
        // holidayOption: data.officialDayOptionsMDW.key,
        // weekendOption: data.weekendOptionsMDW.key,
      };

      if (selectedCategory?.key === "MONTHLYDAYWEEK") {
        newNode["monthlyOccurrence"] = {
          ...newNode["monthlyOccurrence"],
          weekday: {
            position: data.Occur1234Last?.key,
            weekDay: data.selectedWeekDays?.key,
          },
        };
      }
    }

    // newNode["notificationTypes"] = {
    //   mail: data[`thenSendNotifyWith_MAIL`],
    //   im: data[`thenSendNotifyWith_IM`],
    // };

    if (newNode) {
      const response = await fetchOccurencesEvaluation({
        variables: {
          createSchedulerInput: {
            ...newNode,
            workspace,
            // startDate: moment(newNode?.startDate + " " + "00:00").toISOString(true),
            // endDate: moment(newNode?.endDate + " " + "00:00").toISOString(true),
          },
        },
      });
      //!------------------------------------Checks for the new node or old node to update
      if (response?.data?.evaluateSchedulerOccurrenceDates?.length === 0) {
        showError();
      } else {
        if (!editSchDia) {
          // If editSchDia is false, add the newNode to the selectedSchedulerData
          // setSchedulerData((prevData: any) => ({ ...prevData, [newNode.uid]: newNode })); //note editli
          setSchedulerData((prevData: any[]) => (prevData && prevData.length > 0 ? [...prevData, newNode] : [newNode])); //note editten onceki
        } else {
          // If editSchDia is true, check if the node with the same UID exists

          if (selectedSchedulerData?.uid == newNode.uid) {
            // If the node with the same UID exists, update it
            // setSchedulerData((prevData: any) => ({ //note editli
            //   ...prevData,
            //   [newNode.uid]: newNode,
            // }));

            // setSchedulerData((prevData: any[]) => [...prevData, newNode]); //note editten onceki

            let filteredData = schedulerData.filter((item: any) => item.uid !== newNode.uid);
            setSchedulerData(filteredData);
            setSchedulerData((prevData: any[]) =>
              prevData && prevData.length > 0 ? [...prevData, newNode] : [newNode],
            );
          } else {
            // If the node with the same UID doesn't exist, add the newNode
            setSchedulerData((prevData: any[]) =>
              prevData && prevData.length > 0 ? [...prevData, newNode] : [newNode],
            );
          }
          setEditSchDia(false); // Reset the editSchDia flag
        }

        setVisible(false);
        showSuccess();
        resetComponent();
        setLoadingButton(false);
      }
    }
  };
  const [fetchOccurencesEvaluation, { data, loading, error }] = useEvaluateSchedulerOccurrenceDatesLazyQuery({
    variables: {
      createSchedulerInput: { ...selectedSchedulerData, workspace }, // value for 'createSchedulerInput'
    },
  });
  if (loading) {
    // Handle loading state
  }

  if (error) {
    // Handle error state
    console.error(error);
  }
  let isVisible = editSchDia ? editSchDia : visible;
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* <Toast ref={toast} position="top-right" /> */}

        <div className=" gap-2">
          {/* --------------------------------------------------------------------------Dialog */}
          <div className=" flex justify-content-start">
            <SignumGeneralDialog
              show={isVisible} // Show the dialog when editSchDia is true
              setShow={setVisible} // Pass the setShow function to control the dialog visibility
              title={editSchDia ? t("Edit Schedule") + ` - ${selectedSchedulerData?.name}` : t("New Schedule")} // Specify the title here
              dialogStyle={{ width: "74rem", overflow: "hidden" }} // Adjust the dialog style as needed
              //footer={renderFooterAdd} // Pass your footer content
              handleSubmit={() => {
                handleSubmit(onSubmit)();
              }}
              onHide={() => {
                resetComponent();
                setEditSchDia(false);
              }}
              submitButtonLoading={loadingButton}
            >
              {/* ------------------------------------------------------------------------------------------START OF FIRST and SECOND LINE OF THE TAB */}

              <CommonFormSchedulerForm
                selectedSchedulerData={selectedSchedulerData}
                errors={errors}
                control={control}
                labelStyle={labelStyle}
                columnStyle={columnStyle}
                selectedCategory={selectedCategory}
                categories={categories}
                setSelectedCategory={setSelectedCategory}
                setValue={setValue}
                endDateGeneral={endDateGeneral}
                startDateGeneral={startDateGeneral}
                editSchDia={editSchDia}
                startDateForMonths={startDateForMonths}
                setStartDateForMonths={setStartDateForMonths}
                endDateForMonths={endDateForMonths}
                setEndDateForMonths={setEndDateForMonths}
              ></CommonFormSchedulerForm>
              {/* ------------------------------------------------------------------------------------------START OF 3 LINE OF THE TAB */}
              {/* -------------------------------------------------------------------------------DAILY */}

              {selectedCategory?.key === "DAILY" && (
                <DailySchedulerForm
                  selectedSchedulerData={selectedSchedulerData}
                  officialDayOptions={officialDayOptions}
                  weekendOptions={weekendOptions}
                  errors={errors}
                  control={control}
                  editSchDia={editSchDia}
                  setValue={setValue}
                ></DailySchedulerForm>
              )}
              {/* -------------------------------------------------------------------------------WEEKLY */}
              {selectedCategory?.key === "WEEKLY" && (
                <WeeklySchedulerForm
                  selectedSchedulerData={selectedSchedulerData}
                  control={control}
                  WeekDays={WeekDays}
                  errors={errors}
                  officialDayOptions={officialDayOptions}
                  weekendOptions={weekendOptions}
                  editSchDia={editSchDia}
                  setValue={setValue}
                ></WeeklySchedulerForm>
              )}
              {/* ------------------------------------------------------------------------------- MONTHLY */}
              {selectedCategory?.key === "MONTHLYORDINAL" && (
                <MonthlyOrdinalSchedulerForm
                  selectedSchedulerData={selectedSchedulerData}
                  control={control}
                  errors={errors}
                  DaysofMonth={DaysofMonth}
                  monthsData={monthsData}
                  officialDayOptions={officialDayOptions}
                  weekendOptions={weekendOptions}
                  editSchDia={editSchDia}
                  setValue={setValue}
                  startDateForMonths={startDateForMonths}
                  setStartDateForMonths={setStartDateForMonths}
                  endDateForMonths={endDateForMonths}
                  setEndDateForMonths={setEndDateForMonths}
                ></MonthlyOrdinalSchedulerForm>
              )}
              {selectedCategory?.key === "MONTHLYDAYWEEK" && (
                <MonthlyDayWeekSchedulerForm
                  selectedSchedulerData={selectedSchedulerData}
                  control={control}
                  errors={errors}
                  Occur1234Last={Occur1234Last}
                  WeekDays={WeekDays}
                  monthsData={monthsData}
                  officialDayOptions={officialDayOptions}
                  weekendOptions={weekendOptions}
                  editSchDia={editSchDia}
                  DaysofMonth={DaysofMonth}
                  setValue={setValue}
                  startDateForMonths={startDateForMonths}
                  setStartDateForMonths={setStartDateForMonths}
                  endDateForMonths={endDateForMonths}
                  setEndDateForMonths={setEndDateForMonths}
                ></MonthlyDayWeekSchedulerForm>
              )}
            </SignumGeneralDialog>
          </div>
        </div>
      </form>
    </>
  );
};
