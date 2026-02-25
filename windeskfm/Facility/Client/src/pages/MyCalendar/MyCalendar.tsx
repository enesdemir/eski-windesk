import React, { Children, useEffect, useState, useCallback } from "react";
import { Calendar, momentLocalizer, SlotInfo, Views } from "react-big-calendar";
import moment from "moment";
// import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
//import { luxonLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { Dialog } from "primereact/dialog";
// import { DateTime, Settings } from 'luxon'
import "moment/locale/en-gb";
import "moment/locale/tr";

// import "primeicons/primeicons.css";
// import "primereact/resources/themes/lara-light-indigo/theme.css";
// import "primereact/resources/primereact.css";
// import "primeflex/primeflex.css";
import TaskService from "../../services/tasks";
import { useTranslation } from "react-i18next";
import useToast from "../../hooks/useToast";
import { useAppSelector } from "../../app/hook";

//const localizer = luxonLocalizer(DateTime);
const localizer = momentLocalizer(moment);
moment.locale("tr");
// @ts-ignore
//const DnDCalendar = withDragAndDrop(Calendar);
//const d1 = DateTime.now();
export function MyCalendar() {
  useEffect(() => {
    getTasks();
  }, []);

  const holiDays = [
    {
      start: {
        day: 14,
        month: 1,
        year: 2023,
      },
      end: {
        day: 15,
        month: 1,
        year: 2023,
      },
    },
    {
      start: {
        day: 17,
        month: 1,
        year: 2023,
      },
      end: {
        day: 18,
        month: 1,
        year: 2023,
      },
    },
  ];
  const { t } = useTranslation(["common"]);
  const [culture, setCulture] = useState<any>(localStorage.getItem("i18nextLng"));
  const { toast } = useToast();
  const [newEvent, setNewEvent] = useState<any>([]);
  const [eventDetails, setEventDetails] = useState<any>("");
  const [showEvent, setShowEvent] = useState(false);
  const [view, setView] = useState(Views.MONTH);
  const [date, setDate] = useState(new Date());
  const auth = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState<boolean>(false);

  // const getEvents = () => {
  //   TaskService.findAssignedTasks("swagger", userId)
  //     .then((res) => {
  //       let a = res.data;
  //       a.forEach((node: any) => {
  //         setNewEvent((prev: any) => [...prev, {
  //           start: new Date(node.calendar.start),
  //           end: new Date(node.calendar.end),
  //           title: node.calendar.title,
  //           resource: node.workSpace,
  //         }]);
  //       });
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: t("Error"),
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 3000,
  //       });
  //     });
  // };

  const getTasks = () => {
    setLoading(true);
    let tempWorkSpaceId = "swagger";
    TaskService.findAssignedTasksWithPagination(tempWorkSpaceId, {
      page: 1,
      limit: 50000,
      orderBy: "DESC",
      orderByColumn: ["name"],
    })
      .then(async (res) => {
        console.log(res);
        let a = res.data;
        a.forEach((node: any) => {
          setNewEvent((prev: any) => [
            ...prev,
            {
              start: new Date(node.calendar.start),
              end: new Date(node.calendar.end),
              title: node.calendar.title,
              resource: node.workspace,
            },
          ]);
        });
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  // const handleAddEvent = () => {
  //   setAllEvents([...allEvents, newEvent])
  //   console.log(...allEvents, "ALL");
  //   console.log(newEvent, "NEW");
  // }
  var x = localStorage.getItem("i18nextLng");
  useEffect(() => {
    setCulture(x);
  }, [x]);

  // const onEventResize = (data: any) => {
  //   const { start, end } = data;

  //   // setAllEvents((state: any) => {
  //   //     state.events[0].start = start;
  //   //     state.events[0].end = end;
  //   //     return { events: [...state.events] };
  //   // });
  // };

  // const modalFooter = () => {
  //   return (
  //     <div>
  //       <Button
  //         label="close modal"
  //         onClick={() => setShowDialog(false)}
  //       />
  //     </div>
  //   );
  // };
  const ColoredDateCellWrapper: React.ComponentType = (deneme: any) => {
    return React.cloneElement(Children.only(deneme.children), {
      style: {
        ...deneme.children.style,
        backgroundColor: control(deneme.value),
      },
    });
  };

  const control = (value: any) => {
    const a = holiDays.map((holiday) => {
      if (
        (holiday.start.day === value.getDate() || holiday.end.day === value.getDate()) &&
        (holiday.start.month === value.getMonth() || holiday.end.month === value.getMonth()) &&
        (holiday.start.year === value.getFullYear() || holiday.end.year === value.getFullYear())
      ) {
        return "lightgrey";
      } else {
        return "";
      }
    });

    return a.includes("lightgrey") ? "lightgrey" : "";
  };

  // const myCustomMonthDateHeader = ({ label, date }: DateHeaderProps) => {
  //   return {
  //     label,
  //     date,
  //   }
  // }

  const onView = useCallback((newView: any) => setView(newView), [setView]);
  const onNavigate = useCallback((newDate: any) => setDate(newDate), [setDate]);

  return (
    <div className="card">
      <Dialog
        position={"right"}
        header={t("Task Details")}
        visible={showEvent}
        style={{ width: "35vw" }}
        //footer={modalFooter}
        onHide={() => setShowEvent(false)}
      >
        <p>Workspace Name : {eventDetails.name}</p>
        <p>Created At: {eventDetails.createdAt}</p>
        <p>Updated At: {eventDetails.updatedAt}</p>
      </Dialog>

      {/*<h1>Calender</h1>*/}
      {/*<h2>Add New Event</h2>*/}
      {/*<div>*/}
      {/*  /!* <input type = "text" placeholder="Add Title" style={{width:"%20", marginRight:"10px"}} value = {newEvent.title}*/}
      {/*          onChange={(e) => setNewEvent({...newEvent, title: e.target.value })}*/}
      {/*          /> *!/*/}
      {/*  <InputText value={newEvent.title} onChange={(e:any) => setNewEvent({...newEvent, title: e.target.value })}  />*/}
      {/*  <div></div>*/}
      {/*  <PrimeCalendar  value={newEvent.start} placeholder="Start Date" onChange={(start:any) => setNewEvent({...newEvent, start:start.value})} showIcon />*/}
      {/*  <div></div>*/}
      {/*  <PrimeCalendar value={newEvent.end} placeholder="End Date" onChange={(end:any) => setNewEvent({...newEvent, end:end.value})} showIcon />*/}
      {/*  <div></div>*/}
      {/*  <Button label="Add Event" onClick={handleAddEvent} />*/}
      {/*</div>*/}
      <Calendar
        date={date}
        onView={onView}
        view={view}
        onNavigate={onNavigate}
        events={newEvent}
        localizer={localizer}
        culture={culture}
        messages={{
          date: t("Date"),
          time: t("Time"),
          event: t("Event"),
          allDay: t("All Day"),
          week: t("Week"),
          work_week: t("Work Week"),
          day: t("Day"),
          month: t("Month"),
          previous: t("Back"),
          next: t("Next"),
          yesterday: t("Yesterday"),
          tomorrow: t("Tomorrow"),
          today: t("Today"),
          agenda: t("Agenda"),

          noEventsInRange: "There are no events in this range.",

          showMore: (total) => `+${total}` + t(" more"),
        }}
        //onEventDrop={onEventDrop}
        //onEventResize={onEventResize}
        //resizable
        style={{ height: "100vh" }}
        selectable={true}
        onSelectEvent={(event) => {
          setEventDetails(event?.resource);
          setShowEvent(true);
        }}
        onSelectSlot={(slotInfo: SlotInfo) => {
          onView(Views.DAY);
          onNavigate(slotInfo.start);
        }}
        components={{
          dateCellWrapper: ColoredDateCellWrapper,
          // header: Header,
          // month: {
          //     dateHeader: myCustomMonthDateHeader,
          // },
        }}
      />
    </div>
  );
}
