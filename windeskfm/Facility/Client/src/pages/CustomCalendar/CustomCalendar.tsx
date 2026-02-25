import React, { useEffect, useMemo, useState } from "react";
import { Calendar, momentLocalizer, Event, Views, View, ToolbarProps } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import "./styles/calendarStyle.css";
import "moment/locale/en-gb";
import "moment/locale/tr";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import moment from "moment/min/moment-with-locales";

interface CustomEvent extends Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type?: string;
  color?: string;
  textColor?: string;
}

interface CalendarProps {
  events: CustomEvent[];
  eventColors?: { [key: string]: string };
  onSelectEvent?: (event: CustomEvent) => void;
  onSelectSlot?: (slotInfo: { start: Date; end: Date; slots: Date[] }) => void;
  defaultView?: View;
  setSelectedEvent?: any;
}

const CustomToolbar: React.FC<ToolbarProps<CustomEvent, object>> = ({ label, onNavigate, onView }) => {
  const { t } = useTranslation(["common"]);

  return (
    <div
      className="rbc-toolbar"
      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px" }}
    >
      <div>
        <Button icon="pi pi-angle-left" onClick={() => onNavigate("PREV")} className="calendar-toolbar-prev-btn" />
        <Button label={t("Today")} onClick={() => onNavigate("TODAY")} className="calendar-toolbar-today-btn" />
        <Button icon="pi pi-angle-right" onClick={() => onNavigate("NEXT")} className="calendar-toolbar-next-btn" />
      </div>

      <span className="rbc-toolbar-label" style={{ fontSize: "18px", fontWeight: "bold" }}>
        {label}
      </span>

      <div className="flex flex-wrap justify-content-center">
        <Button label={t("Month")} onClick={() => onView("month")} className="calendar-toolbar-month-btn" />
        <Button label={t("Week")} onClick={() => onView("week")} className="calendar-toolbar-week-btn" />
        <Button label={t("Day")} onClick={() => onView("day")} className="calendar-toolbar-day-btn" />
        <Button label={t("Agenda")} onClick={() => onView("agenda")} className="calendar-toolbar-agenda-btn" />
      </div>
    </div>
  );
};

const CustomCalendar: React.FC<CalendarProps> = ({
  events,
  eventColors,
  onSelectEvent,
  onSelectSlot,
  defaultView = Views.MONTH,
}) => {
  const { t } = useTranslation(["common"]);
  // const localizer = momentLocalizer(moment);



  const [view, setView] = useState<View>(defaultView);
  const [culture, setCulture] = useState<any>(localStorage.getItem("i18nextLng"));
  const [listedEvents, setListedEvents] = useState<CustomEvent[]>([]);
  const [moraTaskModalIsOpen, setMoraTaskModalIsOpen] = useState(false);
  const localizer = useMemo(() => {
    moment.locale(culture); 
    return momentLocalizer(moment);
  }, [culture]);
  
  const eventPropGetter = (event: CustomEvent) => {
    const backgroundColor = event.color || eventColors?.[event.type || "default"] || "#3174ad";
    const color = event.textColor || "#fff";

    return {
      style: {
        backgroundColor,
        color,
        border: "none",
        fontSize: "12px",
      },
    };
  };

  var x = localStorage.getItem("i18nextLng");
  useEffect(() => {
    setCulture(x);
  }, [x]);

  const handleShowMore = (events: CustomEvent[], date: Date) => {
    setListedEvents(events);
    setMoraTaskModalIsOpen(true);
  };

  const handleDrillDown = (date: Date, view: View) => {
    setMoraTaskModalIsOpen(true);
  }; //modaldan önce calendarda gün sayfasına geçiyordu onu iptal etmek için ekledim

  return (
    <div style={{ height: 600 }}>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        selectable
        onSelectEvent={onSelectEvent}
        onSelectSlot={onSelectSlot}
        onView={(newView) => setView(newView)}
        view={view}
        style={{ height: "100%" }}
        eventPropGetter={eventPropGetter}
        components={{ toolbar: CustomToolbar }}
        culture={culture}
        onDrillDown={handleDrillDown}
        onShowMore={handleShowMore}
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

          noEventsInRange: t("There are no events in this range."),

          showMore: (total) => `+${total}` + t(" more"),
        }}
      />

      {moraTaskModalIsOpen && (
        <SignumSlidingDialog
          show={moraTaskModalIsOpen}
          setShow={setMoraTaskModalIsOpen}
          modal={false}
          dialogStyle={{ width: "25vw", height: "30vh" }}
          position={"center"}
          title={listedEvents[0].start.toDateString()}
          onHide={() => {
            setListedEvents([]);
          }}
        >
          <ul style={{ listStyle: "none", padding: 0 }}>
            {events.map((event, index) => (
              <li
                key={index}
                style={{
                  backgroundColor: event.color || eventColors?.[event.type || "default"] || "#3174ad",
                  padding: "1px",
                  marginBottom: "2px",
                  borderRadius: "4px",
                }}
              >
                {event.title}
              </li>
            ))}
          </ul>
        </SignumSlidingDialog>
      )}
    </div>
  );
};

export default CustomCalendar;
