import { convertToLocalDateTimeFromUTC, convertToLocalDateTimeFromUTCForCalendar } from "@/utils/timezone.utils";
import { DataView } from "primereact/dataview";
import { useTranslation } from "react-i18next";

interface Params {
  issuePreData: any[];
}

export const IssuesDataView = ({ issuePreData }: Params) => {
  const { t } = useTranslation(["common"]);
  const itemTemplate = (issue: any, layout: "list" | "grid") => {
    const rsppTime = issue?.slaTime?.find((item: any) => item.RSPP)?.RSPP;
    const fxppTime = issue?.slaTime?.find((item: any) => item.FXPP)?.FXPP;

    return (
      <div
        className="w-full border-1 border-gray-200 border-round-xl p-3 m-2 cursor-pointer bg-cyan-100"
        onClick={() => {}}
      >
        <p className="text-lg font-bold">{issue.taskCode}</p>
        {rsppTime && (
          <div className="flex flex-row align-items-center">
            <i className="pi pi-clock mr-2" />
            <span className="ml-2">(Y)</span>
            <p className="ml-2">{rsppTime}</p>
          </div>
        )}
        {fxppTime && (
          <div className="flex flex-row align-items-center">
            <i className="pi pi-clock mr-2" />
            <span className="ml-2">(D)</span>
            <p className="ml-2">{fxppTime}</p>
          </div>
        )}
        {issue?.appointmentDate && (
          <p className="text-lg mt-3">
            <span className="font-bold">{t("Appointment Date")}:</span> {issue?.appointmentDate}
          </p>
        )}
      </div>
    );
  };

  return (
    <div>
      <DataView value={issuePreData || []} itemTemplate={itemTemplate} emptyMessage=" " />
    </div>
  );
};
