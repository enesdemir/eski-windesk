import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import { Checkbox } from "primereact/checkbox";
import { Calendar } from "primereact/calendar";
import { useAddWorkingHoursMutation } from "../../../graphql/mutations/workorder/slaCalendarWorkDays.mutations.hooks";
import { Button } from "primereact/button";
import moment from "moment";
const language = localStorage.getItem("i18nextLng")?.toString();
interface Params {
  daysDia: boolean;
  setDaysDia: React.Dispatch<React.SetStateAction<boolean>>;
  slaCalendarRefetch: () => void;
  selectedSlaCalendar: any;
}

const SLACalendarDaysForm = ({ daysDia, setDaysDia, slaCalendarRefetch, selectedSlaCalendar }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [workingDays, setWorkingDays] = useState<any>([]);
  const [newDataDays, setNewDataDays] = useState<any>();
  const [workingDayIsActive, setWorkingDayIsActive] = useState<any>(false);
  const [checkAllDays, setCheckAllDays] = useState<any>([]);

  const schema = yup.object({});

  const [addWorkingHoursMutation, { data: workinHoursData, loading: loadingAddWorking, error }] =
    useAddWorkingHoursMutation({
      variables: {
        addWorkingHoursInput: {
          slaCalendarId: null,
          workingDays: null,
        },
      },
    });

  useEffect(() => {
    setNewDataDays(
      selectedSlaCalendar.parentOfDay.filter((day: any) => day.parentOfWorkingHourConnection.edges.length > 0),
    );
  }, [selectedSlaCalendar]);

  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const form = useForm();

  useEffect(() => {
    let formattedCalendar: any = [];
    let defaultId = Math.floor(100000 + Math.random() * 900000);

    if (selectedSlaCalendar) {
      selectedSlaCalendar?.parentOfDay?.map((slaDay: any, i: any) => {
        let workHours = slaDay?.parentOfWorkingHourConnection?.edges.map((edge: any) => edge);

        let singleSla = {
          day: slaDay?.name,
          code: slaDay?.code,
          isActive: slaDay?.parentOfWorkingHourConnection?.edges?.length > 0,
          row:
            (slaDay?.code === "monday" && "1") ||
            (slaDay?.code === "tuesday" && "2") ||
            (slaDay?.code === "wednesday" && "3") ||
            (slaDay?.code === "thursday" && "4") ||
            (slaDay?.code === "friday" && "5") ||
            (slaDay?.code === "saturday" && "6") ||
            (slaDay?.code === "sunday" && "7"),
          workingHours:
            slaDay?.parentOfWorkingHourConnection?.edges?.length > 0
              ? workHours.map((wHour: any, j: any) => {
                  return { ...wHour.node, id: wHour.node.id };
                })
              : [{ startTime: "", endTime: "", startEndTime:{startTime: "", endTime:""}, id: defaultId + i }],
        };

        formattedCalendar.push(singleSla);
      });

      setWorkingDays([...formattedCalendar]);
    }
    let formattedNewDaysData: any = [];

    if (selectedSlaCalendar) {
      selectedSlaCalendar?.parentOfDay?.map((slaDay: any, i: any) => {
        if (slaDay?.parentOfWorkingHourConnection?.edges.length) {
          slaDay?.parentOfWorkingHourConnection?.edges.map((edge: any) => {
            let newSingleHour = {
              id: edge.node.id,
              day: slaDay?.code,
              updated: false,
              deleted: false,
              added: false,
              startTime: edge.node.startTime,
              endTime: edge.node.endTime,
              startEndTime: edge.node.startEndTime,
              isFromDb: true,
            };
            formattedNewDaysData.push(newSingleHour);
            setNewDataDays(formattedNewDaysData);
          });
        } else {
          let newSingleHour = {
            id: defaultId + i,
            day: slaDay?.code,
            updated: false,
            deleted: false,
            added: false,
            startTime: "",
            endTime: "",
            startEndTime: {startTime: "", endTime:""},
          };
          formattedNewDaysData.push(newSingleHour);
          setNewDataDays(formattedNewDaysData);
        }
      });
    }
  }, [selectedSlaCalendar]);

  const checkOverlap = (array: any) => {
    for (let i = 0; i < array.length; i++) {
      const obj1 = array[i];
      for (let j = i + 1; j < array.length; j++) {
        const obj2 = array[j];
        const startTime1 = new Date(obj1.startEndTime.startTime);
        const endTime1 = new Date(obj1.startEndTime.endTime);
        const startTime2 = new Date(obj2.startEndTime.startTime);
        const endTime2 = new Date(obj2.startEndTime.endTime);

        if ((startTime2 >= startTime1 && startTime2 <= endTime1) || (endTime2 >= startTime1 && endTime2 <= endTime1)) {
          return true;
        }
      }
    }
    // Hiçbir zaman aralığı birbirini kapsamıyor veya çakışmıyor
    return false;
  };

  const checkStartTimeEndTime = (array: any) => {
    if (!array.length) return false;
    for (let i = 0; i < array.length; i++) {
      let startTime = array[i].startEndTime.startTime;
      let endTime = array[i].startEndTime.endTime;
      if (endTime < startTime) {
        return true;
      }
    }
    return false;
  };

  const onSubmit = () => {
    let formattedWorkingDays: any = [];

    let conflictTime: any; //eklenen startTime endTime'ları daha önce girilmiş end start aralığında olmasını kontrol edeceğimiz değer
    let startEndTime: any;
    let validateTime: any;

    workingDays.map((wDay: any, w: any) => {
      const dbHoursOfDay = newDataDays.filter((nd: any) => nd.day === wDay.code && nd.deleted === false);
      const addedData = newDataDays.filter((nd: any) => nd.added === true && nd.day === wDay.code);
      const deletedData = newDataDays.filter(
        (nd: any) => nd.added === false && nd.deleted === true && nd.day === wDay.code,
      );
      const updatedData = newDataDays.filter(
        (nd: any) => nd.added === false && nd.deleted === false && nd.updated === true && nd.day === wDay.code,
      );

      const keysArray = Object.keys(checkAllDays);

      // const allDayData = newDataDays.filter((nd: any) => nd.day === Object.keys(checkAllDays)[w]);
      const allDayData = newDataDays.filter((nd: any) => keysArray.includes(nd.day));

      const formattedDbHoursOfDay = dbHoursOfDay.map((item: any) => ({
        startTime: new Date(item.startTime),
        endTime: new Date(item.endTime),
        startEndTime:{startTime: new Date(item.startEndTime.startTime), endTime: new Date(item.startEndTime.endTime)},
      }));

      const formattedAddedData = addedData.map((item: any) => ({
        startTime: item.startEndTime.startTime,
        endTime: item.startEndTime.endTime,
      }));

      const formattedUpdatedData = updatedData.map((item: any) => ({
        id: item.id,
        workingHours: {
          startTime: item.startEndTime.startTime,
          endTime: item.startEndTime.endTime,
        },
      }));

      const formattedDeletedData = deletedData.map((item: any) => item.id);

      const checkOverlapData = newDataDays.filter(
        (nd: any) => nd.deleted === false && nd.startTime !== "" && nd.day === wDay.code,
      );

      const formattedCheckOverlapData = checkOverlapData.map((co: any) => ({
        startTime: new Date(co.startTime),
        endTime: new Date(co.endTime),
        startEndTime:{startTime: new Date(co.startEndTime.startTime), endTime: new Date(co.startEndTime.endTime)},
      }));

      if (checkOverlap(formattedDbHoursOfDay)) {
        conflictTime = true;
      }

      if (checkStartTimeEndTime(formattedDbHoursOfDay)) {
        validateTime = true;
      }

      if (!wDay.isActive && wDay.workingHours[0].__typename) {
        //veritabanından gelen günlerin check'ini kaldırıp inputunu silmeden kaydet dediğimizde o güne ait saatlerin silinmesini istiyoruz.
        let singleDay = {
          day: wDay.code,
          deleted: wDay.workingHours.map((item: any) => item.id),
          added: formattedAddedData,
          updated: formattedUpdatedData,
          isAllDay: allDayData.filter((ad: any) => ad.day === wDay.code).length ? true : false,
        };
        formattedWorkingDays.push(singleDay);
      }
      if (wDay.isActive) {
        let singleDay = {
          day: wDay.code,
          added: formattedAddedData,
          deleted: formattedDeletedData,
          updated: formattedUpdatedData,
          isAllDay: allDayData.filter((ad: any) => ad.day === wDay.code).length ? true : false,
        };
        formattedWorkingDays.push(singleDay);
      }
    });

    let filteredFormattedData = formattedWorkingDays.filter(
      (fitem: any) => fitem.added.length > 0 || fitem.deleted.length > 0 || fitem.updated.length > 0 || fitem.isAllDay,
    );

    let newSlaCalendarDaysNode = {
      addWorkingHoursInput: {
        slaCalendarId: selectedSlaCalendar.id,
        // isWorking: true, BACKEND'E EKLENECEK
        workingDays: filteredFormattedData,
      },
    };
    newSlaCalendarDaysNode.addWorkingHoursInput.workingDays.forEach((item: any) => {
      let addedItemData = item.added.filter((addedItem: any) => addedItem.startTime && addedItem.endTime);
      item.added = addedItemData;
    });

    if (conflictTime || validateTime) {
      if (conflictTime) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("The hours you enter should not conflict"),
          life: 3000,
        });
        conflictTime = false;
      }
      if (validateTime) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Başlangıç Saati Bitiş Saatinden Büyük olamaz"),
          life: 3000,
        });
        validateTime = false;
      }
    } else {
      addWorkingHoursMutation({ variables: newSlaCalendarDaysNode })
        .then((res) => {
          slaCalendarRefetch();
          setDaysDia(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("SLA Calendar Days Updated"),
            life: 3000,
          });
        })
        .catch((err) => {
          console.log(err, "err");
        });
    }
  };

  const sortedWorkingDays = workingDays.slice().sort((a: any, b: any) => a.row - b.row);
  console.log("workingDays ============================= ", workingDays); 
  return (
    <form>
      <SignumGeneralDialog
        title={daysDia === true ? t("Working Days") : ""}
        show={daysDia === true ? daysDia : false}
        setShow={setDaysDia}
        dialogStyle={{ width: "80rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={loadingAddWorking}
        // submitButtonDisabled={!workingDayIsActive}
      >
        <div className="card">
          <ul className="list-none p-0 m-0">
            {sortedWorkingDays.map((workingDay: any) => (
              <li
                key={workingDay?.code}
                className="flex flex-column gap-3 md:flex-row p-2 border-bottom-1 surface-border"
              >
                <div className="flex flex-1">
                  <div className="col">
                    <div className="flex align-items-center flex-1">
                      <div className="col-12">
                        <Controller
                          name={workingDay?.code}
                          control={control}
                          defaultValue={workingDay?.isActive}
                          render={({ field: props }) => (
                            <Checkbox
                              {...props}
                              checked={props.value}
                              onChange={(e) => {
                                props.onChange(e.target.checked);

                                let tmpWorkingDays = workingDays;
                                let selectedDay: any = tmpWorkingDays?.find((day: any) => day?.code === e.target.name);
                                if (selectedDay) {
                                  selectedDay.isActive = e.target.checked;
                                  // setWorkingDayIsActive(true);
                                  if (selectedDay.isActive === false) {
                                    delete checkAllDays[workingDay.code];
                                  }
                                }
                                setWorkingDays([...tmpWorkingDays]);
                              }}
                            />
                          )}
                        />
                        <label htmlFor="ingredient1" className="ml-2">
                          {t(workingDay?.day)}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row">
                  {workingDay?.workingHours.map((wHour: any, index: any) => (
                    <div key={index} className="col" style={{ padding: "3px 0 3px 0" }}>
                      <div className="flex align-items-center flex-1">
                        <div className="col-5 ">
                          <Controller
                            name={`${workingDay?.code}.startTime`}
                            control={control}
                            //defaultValue={wHour?.startTime ? new Date(wHour?.startEndTime?.startTime) : null}
                            render={({ field }) => (
                              <Calendar
                                className="right-side-flat w-full"
                                inputClassName="integrated-input"
                                locale={language}
                                placeholder={t("Start Time")}
                                id={`calendar-24h-start-${index}`}
                                value={wHour.startEndTime.startTime ? new Date(wHour?.startEndTime?.startTime) : null}
                                onChange={(e: any) => {
                                  let tmpWorkingDays = workingDays;

                                  tmpWorkingDays.forEach((day: any) => {
                                    if (day.workingHours && day.workingHours.length > 0) {
                                      day.workingHours.forEach((workingHour: any) => {
                                        if (workingHour.id === wHour.id) {
                                          workingHour.startEndTime.startTime = e.value;
                                        }
                                      });
                                    }
                                  });

                                  setWorkingDays([...tmpWorkingDays]);
                                  let tmpNewDataDays = newDataDays;
                                  tmpNewDataDays.forEach((newDay: any) => {
                                    if (newDay.id === wHour.id) {
                                      if (newDay.isFromDb) {
                                        newDay.startEndTime.startTime = e.value;
                                        newDay.updated = true;
                                        newDay.startEndTime.endTime && setWorkingDayIsActive(true);
                                      } else {
                                        newDay.startEndTime.startTime = e.value;
                                        newDay.added = true;
                                        newDay.startEndTime.endTime && setWorkingDayIsActive(true);
                                      }
                                    }
                                  });
                                  setNewDataDays([...tmpNewDataDays]);
                                }}
                                timeOnly
                                hourFormat="24"
                                showIcon
                                disabled={
                                  !workingDay?.isActive ||
                                  (checkAllDays.hasOwnProperty(workingDay.code) &&
                                    checkAllDays[workingDay.code] === true)
                                }
                                icon={() => <i className="pi pi-clock" />}
                              />
                            )}
                          />
                        </div>
                        <div className="col-5 ">
                          <Controller
                            name={`${workingDay?.code}.endTime`}
                            control={control}
                            //defaultValue={wHour?.endTime ? new Date(wHour?.startEndTime?.endTime) : null}
                            render={({ field }) => (
                              <Calendar
                                className="right-side-flat w-full"
                                inputClassName="integrated-input"
                                placeholder={t("End Time")}
                                id={`calendar-24h-end-${index}`}
                                value={wHour.startEndTime.endTime ? new Date(wHour?.startEndTime?.endTime) : null}
                                onChange={(e: any) => {
                                  let tmpWorkingDays = workingDays;

                                  tmpWorkingDays.forEach((day: any) => {
                                    if (day.workingHours && day.workingHours.length > 0) {
                                      day.workingHours.forEach((workingHour: any) => {
                                        if (workingHour.id === wHour.id) {
                                          workingHour.startEndTime.endTime = e.value;
                                        }
                                      });
                                    }
                                  });
                                  setWorkingDays([...tmpWorkingDays]);
                                  //<----> veritabanından gelmiş datanın isActive'ini update ve added durumunu yönetiyoruz
                                  let tmpNewDataDays = newDataDays;
                                  tmpNewDataDays.forEach((newDay: any) => {
                                    if (newDay.id === wHour.id) {
                                      if (newDay.isFromDb) {
                                        newDay.startEndTime.endTime = e.value;
                                        newDay.updated = true;
                                        newDay.startEndTime.startTime && setWorkingDayIsActive(true);
                                      } else {
                                        newDay.startEndTime.endTime = e.value;
                                        newDay.added = true;
                                        newDay.startEndTime.startTime && setWorkingDayIsActive(true);
                                      }
                                    }
                                  });
                                  setNewDataDays([...tmpNewDataDays]);
                                  //<--/-->
                                }}
                                timeOnly
                                hourFormat="24"
                                showIcon
                                disabled={
                                  !workingDay?.isActive ||
                                  (checkAllDays.hasOwnProperty(workingDay.code) &&
                                    checkAllDays[workingDay.code] === true)
                                }
                                locale={language}
                                icon={() => <i className="pi pi-clock" />}
                              />
                            )}
                          />
                        </div>
                        <div className="col-2">
                          {workingDay?.isActive ? (
                            <Button
                              icon="pi pi-minus"
                              className="mr-2 p-button p-component p-button-icon-only p-button-text p-button-rounded p-button-danger"
                              size="small"
                              title={"Remove"}
                              onClick={() => {
                                let tmpWorkingDays = workingDays;
                                let selectedDayForRemove: any = tmpWorkingDays?.find(
                                  (day: any) => day?.code === workingDay.code,
                                );

                                selectedDayForRemove.workingHours = selectedDayForRemove?.workingHours.filter(
                                  (selectedHours: any) => selectedHours.id !== wHour.id,
                                );
                                // <--- VERİTABANINDAN GELMİŞ OLAN DATADAN SİLME İŞİ --->
                                if (wHour.__typename) {
                                  let deletedHours = newDataDays.filter((slH: any) => slH.id === wHour.id);
                                  deletedHours[0].deleted = true;
                                  setWorkingDayIsActive(true);
                                  setNewDataDays([...newDataDays]);
                                } else {
                                  //  not !!!! veritabanında olmayan input silindiğinde newDataDays'in içinden de silinecek
                                  let unDeletedHours = newDataDays.filter((slH: any) => slH.id !== wHour.id);
                                  setNewDataDays(unDeletedHours);
                                }

                                setWorkingDays([...tmpWorkingDays]);

                                if (selectedDayForRemove?.workingHours.length === 0) {
                                  selectedDayForRemove?.workingHours.push({
                                    startTime: "",
                                    endTime: "",
                                    startEndTime: {startTime: "", endTime: ""},
                                    id: Math.floor(100000 + Math.random() * 900000),
                                  });
                                }
                              }}
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex-1 text-right">
                  <div className="col-12 pr-0">
                    {workingDay?.isActive ? (
                      <Button
                        icon="pi pi-plus"
                        className="p-button p-component p-button-rounded mr-2 p-button-success p-button-icon-only"
                        size="small"
                        title={"Add New Times"}
                        onClick={() => {
                          let tmpWorkingDays = workingDays;
                          let id = Math.floor(100000 + Math.random() * 900000);
                          let selectedDayForAdd: any = tmpWorkingDays?.find(
                            (day: any) => day?.code === workingDay.code,
                          );
                          if (selectedDayForAdd) {
                            selectedDayForAdd?.workingHours.push({
                              startTime: "",
                              endTime: "",
                              startEndTime: {startTime: "", endTime: ""},
                              id: id,
                            });
                          }
                          setWorkingDays([...tmpWorkingDays]);

                          newDataDays.push({
                            id: id,
                            day: workingDay.code,
                            startTime: "",
                            endTime: "",
                            startEndTime: {startTime: "", endTime: ""},
                            added: true,
                            updated: false,
                            deleted: false,
                          });
                        }}
                      />
                    ) : null}
                  </div>
                  {/* TO DO - backend full time hazır olunca açılacak */}
                  <div className="col-12">
                    <Checkbox
                      onChange={(e: any) =>
                        setCheckAllDays((prevCheckAllDays: any) => ({
                          ...prevCheckAllDays,
                          [workingDay.code]: e.checked,
                        }))
                      }
                      checked={checkAllDays[workingDay.code]}
                      disabled={!workingDay?.isActive}
                    />{" "}
                    <label style={workingDay?.isActive ? {} : { color: "#ccc" }}>24 {t("Hours")}</label>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default SLACalendarDaysForm;
