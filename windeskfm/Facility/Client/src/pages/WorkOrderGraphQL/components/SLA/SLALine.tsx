import moment from "moment";
import { OverlayPanel } from "primereact/overlaypanel";
import { Steps } from "primereact/steps";
import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { convertToLocalDateTimeFromUTCShowTimeZone } from "@/utils/timezone.utils";
import { useAppSelector } from "@/app/hook";
import { useServerTime } from "@/hooks/useServerTime";
import { Countdown } from "./Countdown";

interface Params {
  memorizedSubSlaData: any;
}
export const SLALine = memo(({ memorizedSubSlaData }: Params) => {
  const [selectedSla, setSelectedSla] = useState<any>(null);
  const [items, setItems] = useState<any>([]);
  let isBlock = useRef<boolean>(false);
  let expectedTime = useRef<any>(new Date());
  const op: any = useRef(null);
  const { t } = useTranslation(["common"]);

  const { getServerTime } = useServerTime();
  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );
  const language = useAppSelector((state) => state.language.language);
  const timeFormat = language === "tr" ? "(g:s:d)" : "(d:hh:mm)";
  const timeFormatSeconds = language === "tr" ? "(g:s:d:sn)" : "(d:hh:mm:ss)";

  function convertSecondsToDuration(realTime: number) {
    const totalSeconds = Math.round(Math.max(0, realTime));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number) => String(num).padStart(2, "0");

    return `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  function formatTimeDisplay(timeString?: string): string {
    if (!timeString) return "";

    const parts = timeString.split(":");
    const days = parseInt(parts[0], 10) || 0;
    const hours = parseInt(parts[1], 10) || 0;
    const minutes = parseInt(parts[2], 10) || 0;

    const components: string[] = [];

    if (days > 0) {
      components.push(`${days} ${t("day", { count: days })}`);
    }
    if (hours > 0) {
      components.push(`${hours} ${t("hour", { count: hours })}`);
    }
    if (minutes > 0) {
      components.push(`${minutes} ${t("minute", { count: minutes })}`);
    }

    return components.join(" ");
  }

  const itemRenderer = (item: any) => {
    // Aktif SLA kontrolü (başlamış ve bitmemiş)
    const isActive = item?.startState?.startDate !== null && item?.endState?.endDate === null;

    // Başlamamış SLA'lar için sadece gri içi ve border ile göster
    if (!item?.startState?.startDate) {
      return (
        <>
          <div
            className="inline-flex align-items-center justify-content-center align-items-center border-circle border-1 h-2rem w-2rem z-1 cursor-pointer"
            style={{
              backgroundColor: item?.canceledByRequester || item?.finished ? "transparent" : "gray",
              borderColor: "gray",
              marginTop: "-25px",
            }}
            onClick={(e) => {
              setSelectedSla(item);
              op?.current?.show(e);
            }}
          >
            <span className="font-bold mt-7" style={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
              {formatTimeDisplay(sumTimeStrings(item?.startState?.time, item?.approvedExtensionTime))}
            </span>
          </div>

          {item?.canceledByRequester && !isActive && item?.finished && (
            <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%" }}>
              <p style={{ color: "red" }} className="text-base font-semibold">
                {t("Request Cancellation")}
              </p>
            </div>
          )}

          {!isActive && item?.finished && (
            <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%" }}>
              <p style={{ color: "red" }} className="text-base font-semibold">
                {t("Approved Annex 22")}
              </p>
            </div>
          )}
        </>
      );
    }

    // Use server time - calculated with offset, NO network request
    const currentServerTime = getServerTime();
    const serverTimeIso = currentServerTime.toISOString();

    const currentTime = +moment(
      moment.tz(serverTimeIso, "UTC").tz(item?.timeZone, false).toISOString(true).slice(0, -6),
    );

    let currentMilliseconds = currentTime;
    // let expectedTimeMilliseconds = moment(convertServerLocalDateTime(item?.expectedEndTime, defaultWorkSpace.timezone)).toDate().getTime();
    let expectedTimeMilliseconds = item?.expectedEndTime
      ? +moment(moment.tz(item?.expectedEndTime, "UTC").tz(item?.timeZone, false).toISOString(true).slice(0, -6))
      : 0;

    const backgroundColor =
      item?.canceledByRequester && item?.endState?.endDate === null
        ? "transparent"
        : isBlock.current && item?.isDone === false
          ? "gray"
          : item?.isDone === true && item?.isSucces === true
            ? "green"
            : item?.isDone === true && item?.isSucces === false
              ? "red"
              : "";

    const borderColor =
      (item?.canceledByRequester && item?.endState?.endDate === null) || (isActive && item?.finished)
        ? "gray"
        : isBlock.current && item?.isDone === false
          ? "gray"
          : (item?.isDone === false && currentMilliseconds < expectedTimeMilliseconds) ||
              (item?.isDone === true && item?.isSucces === true) // curent time < expected finish time eklenecek
            ? "green"
            : (item?.isDone === false && currentMilliseconds > expectedTimeMilliseconds) ||
                (item?.isDone === true && item?.isSucces === false) // curent time > expected finish time eklenecek
              ? "red"
              : "";

    return (
      <>
        <div
          className="inline-flex align-items-center justify-content-center align-items-center border-circle border-1 h-2rem w-2rem z-1 cursor-pointer"
          style={{
            backgroundColor: backgroundColor,
            borderColor: borderColor,
            marginTop: "-25px",
          }}
          onClick={(e) => {
            setSelectedSla(item);
            op?.current?.show(e);
          }}
        >
          <span className="font-bold mt-7" style={{ fontSize: "0.9rem", whiteSpace: "nowrap" }}>
            {formatTimeDisplay(sumTimeStrings(item?.startState?.time, item?.approvedExtensionTime))}
          </span>
        </div>

        {item?.endState?.endDate !== null && (
          <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%" }}>
            <p style={{ color: "black" }} className="text-base font-semibold">
              {t("Time Spent")}
            </p>
            <p style={{ color: borderColor }} className="text-base font-semibold -mt-3">
              {" "}
              {convertSecondsToDuration(item?.realTime)}{" "}
            </p>
          </div>
        )}

        {isActive && !item?.canceledByRequester && isActive && !item?.finished && (
          <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%", left: "0" }}>
            <Countdown memorizedSubSlaData={[item]} />
          </div>
        )}

        {isActive && item?.canceledByRequester && (
          <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%" }}>
            <p style={{ color: "red" }} className="text-base font-semibold">
              {t("Request Cancellation")}
            </p>
          </div>
        )}
        {isActive && item?.finished && !item?.canceledByRequester && (
          <div style={{ position: "absolute", top: "-5rem", textAlign: "center", width: "100%" }}>
            <p style={{ color: "red" }} className="text-base font-semibold">
              {t("Approved Annex 22")}
            </p>
          </div>
        )}
      </>
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (memorizedSubSlaData) {
        if (
          !memorizedSubSlaData?.[0].blockState.some(
            (state: any) => state.id === memorizedSubSlaData?.[0]?.currentState.id,
          )
        ) {
          isBlock.current = false;
        } else {
          isBlock.current = true;
        }

        // items.current = memorizedSubSlaData
        //   .filter((item: any) => item.startState.startDate !== null)
        //   .sort((a: any, b: any) => {
        //     const dateA: any = new Date(a.startState.startDate);
        //     const dateB: any = new Date(b.startState.startDate);
        //     return dateA - dateB;
        //   });

        // items.current = items.current.map((item: any) => {
        //   console.log("itemmapppppppppppppppp", item);

        //   return{
        //     ...item,
        //     template: (item: any) => itemRenderer(item),
        //   }
        // });

        let subSlas = memorizedSubSlaData
          .slice()
          .sort((a: any, b: any) => {
            // Başlamamışları en sona koy
            if (!a.startState?.startDate && b.startState?.startDate) return 1;
            if (a.startState?.startDate && !b.startState?.startDate) return -1;
            if (!a.startState?.startDate && !b.startState?.startDate) return 0;

            // İkisi de başlamışsa tarihe göre sırala (eskiden yeniye)
            const dateA = new Date(a.startState.startDate).getTime();
            const dateB = new Date(b.startState.startDate).getTime();
            return dateA - dateB;
          })
          .map((item: any) => {
            return {
              ...item,
              template: (item: any) => itemRenderer(item),
            };
          });

        setItems(subSlas);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [memorizedSubSlaData]);

  function convertStringToDuration(stringDuration: string) {
    if (!stringDuration || stringDuration.trim() === "") {
      return "00:00:00:00";
    }

    const parts = stringDuration.split(":");

    let days = parseInt(parts[0], 10) || 0;
    let hours = parseInt(parts[1], 10) || 0;
    let minutes = parseInt(parts[2], 10) || 0;
    let seconds = parseInt(parts[3], 10) || 0;

    // return `${days.toString().padStart(2, "0")}:${hours.toString().padStart(2, "0")}:${minutes
    //   .toString()
    //   .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    return `${days.toString().padStart(2, "0")}:${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  }

  function sumTimeStrings(time1?: string, time2?: string): string {
    if (!time1) time1 = "000:00:00";
    if (!time2) time2 = "000:00:00";

    const [days1, hours1, minutes1] = time1.split(":").map(Number);
    const [days2, hours2, minutes2] = time2.split(":").map(Number);

    let totalMinutes = minutes1 + minutes2;
    let totalHours = hours1 + hours2 + Math.floor(totalMinutes / 60);
    let totalDays = days1 + days2 + Math.floor(totalHours / 24);

    totalMinutes %= 60;
    totalHours %= 24;

    const formattedDays = String(totalDays).padStart(3, "0");
    const formattedHours = String(totalHours).padStart(2, "0");
    const formattedMinutes = String(totalMinutes).padStart(2, "0");

    return `${formattedDays}:${formattedHours}:${formattedMinutes}`;
  }

  function convertStringToLocalTime(expectedEndTime: string) {
    let utcTime = moment.utc(expectedEndTime);

    // UTC zamanı istenilen zaman dilimine çevirme
    let convertedTime = utcTime.tz("Turkey").format("YYYY-MM-DD HH:mm:ss");
    return convertedTime;
  }

  return (
    <>
      <OverlayPanel className="mt-4 surface-100" ref={op} showCloseIcon dismissable={false}>
        <div className="p-4">
          <p>
            <span className="pi pi-stop"></span> <span className="ml-2">{selectedSla?.slaName}</span>
          </p>
          <p>
            <span className="pi pi-calendar"></span> <span className="ml-2">{selectedSla?.calendarName}</span>
          </p>
          <p>
            <span className="pi pi-tag"></span>{" "}
            <span className="ml-2">
              {selectedSla?.subSlaName} ({selectedSla?.startState?.name} {"->"} {selectedSla?.endState?.name})
            </span>
          </p>
          <p>
            <span className="pi pi-flag"></span>{" "}
            <span className="ml-2">
              {selectedSla?.expectedEndTime
                ? convertToLocalDateTimeFromUTCShowTimeZone(selectedSla?.expectedEndTime, selectedSla?.timeZone)
                : "-"}
            </span>
          </p>
          <p>
            <span className="pi pi-clock"></span> <span className="ml-2">{t("Initial Duration")}</span>{" "}
            <span className="ml-2">{convertStringToDuration(selectedSla?.startState?.time)}</span>
            <span> {timeFormat} </span>
          </p>
          <p>
            <span className="ml-4"> {t("Requested Extension")} </span>
            <span className="ml-2">{convertStringToDuration(selectedSla?.requestedExtensionTime)}</span>
            <span> {timeFormat} </span>
          </p>
          <p>
            <span className="ml-4"> {t("Approved Extension")} </span>
            <span className="ml-2">{convertStringToDuration(selectedSla?.approvedExtensionTime)}</span>
            <span> {timeFormat} </span>
          </p>
          <p>
            <span className="ml-4"> {t("Total Duration")} </span>
            <span className="ml-2">
              {sumTimeStrings(selectedSla?.startState?.time, selectedSla?.approvedExtensionTime)}
            </span>
            <span> {timeFormat} </span>
          </p>
          <p>
            <span className="ml-4"> {t("Pending Duration")} </span>
            <span className="ml-2">{convertSecondsToDuration(selectedSla?.blockStatesTime)}</span>
            <span> {timeFormatSeconds} </span>
          </p>
          <p>
            <span className="ml-4"> {t("Penalty Period")} </span>
            <span className="ml-2">{selectedSla?.delayPeriod ? selectedSla?.delayPeriod : "-"}</span>
          </p>
        </div>
      </OverlayPanel>
      <Steps
        model={items}
        pt={{
          root: { className: items?.length > 3 ? "w-30rem" : `w-${(items?.length || 1) * 9}rem` },
        }}
        readOnly={false}
      />
    </>
  );
});
