import { useState } from "react";
import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import { useTranslation } from "react-i18next";
import { PreviousIssuesDialog } from "./PreviousIssuesDialog";
import { IssuesDataView } from "./IssuesDataView";
import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";
import { AppointmentIssuesTable } from "@/pages/HelpDesk/components/appointmentIssues/AppointmentIssuesTable";
import { ProcessSource } from "@/Enums/Call/call.enum";
import { CallSource } from "@/Enums/Call/call.enum";

interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}

interface Params {
  callUserReferenceId: string;
  issuePreData: any[];
  setIssuePreData: React.Dispatch<React.SetStateAction<any>>;
  currentCall: CurrentCall;
  setCurrentCall: React.Dispatch<React.SetStateAction<CurrentCall>>;
  phoneCallData?: any;
  callSource?: string;
}

export const CallOperations = ({
  callUserReferenceId,
  issuePreData,
  setIssuePreData,
  currentCall,
  setCurrentCall,
  phoneCallData,
  callSource
}: Params) => {
  const [previousIssuesDialog, setPreviousIssuesDialog] = useState(false);
  const [previousAppointmentsDialog, setPreviousAppointmentsDialog] = useState(false);
  const { t } = useTranslation(["common"]);

  const handleOpenPreviousIssuesDialog = () => {
    setPreviousIssuesDialog(true);
  };

  const handleClosePreviousIssuesDialog = () => {
    setPreviousIssuesDialog(false);
  };

  const handleOpenPreviousAppointmentsDialog = () => {
    setPreviousAppointmentsDialog(true);
  };

  return (
    <div className="operations-card card">
      <div className="flex flex-column align-items-center justify-content-between">
        <Divider align="center">
          <div className="inline-flex align-items-center mb-3">
            <b>{t("Case Registration")}</b>
          </div>
        </Divider>

        <div className="flex flex-column align-items-center w-full mb-5">
          <Button
            label={t("Previous Issues")}
            className="w-full p-button-outlined"
            onClick={handleOpenPreviousIssuesDialog}
            severity="secondary"
            rounded
            disabled= {callSource === CallSource.ISSUE}
          />
        </div>

        <div className="flex flex-column align-items-center w-full mb-5">
          <Button
            label={t("Active Appointments")}
            className="w-full p-button-outlined"
            onClick={handleOpenPreviousAppointmentsDialog}
            severity="secondary"
            rounded
            disabled= {callSource === CallSource.ISSUE}
          />
        </div>

        <PreviousIssuesDialog
          open={previousIssuesDialog}
          onClose={handleClosePreviousIssuesDialog}
          callUserReferenceId={callUserReferenceId}
          currentCall={currentCall}
          setCurrentCall={setCurrentCall}
          phoneCallData={phoneCallData}
        />

        <SignumGeneralDialog
          show={previousAppointmentsDialog}
          onHide={() => {
            setPreviousAppointmentsDialog(false);
          }}
          title={t("Active Appointments")}
          dialogStyle={{ width: "60vw" }}
        >
          <AppointmentIssuesTable
            requestedBy={callUserReferenceId}
            setIssuePreData={setIssuePreData}
            processSource={ProcessSource.CALL_CENTER}
            phoneCallData={phoneCallData}
            currentCall={currentCall}
            setCurrentCall={setCurrentCall}
          />
        </SignumGeneralDialog>
      </div>
      <IssuesDataView issuePreData={issuePreData} />
    </div>
  );
};
