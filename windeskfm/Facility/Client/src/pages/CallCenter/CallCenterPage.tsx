import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import { useCallDataTransformer } from "@/hooks/useCallDataTransformer";
import CallInformations from "./components/CallInformations";
import { CallOperations } from "./components/CallOperations";
import { CallRecord } from "./components/CallRecord";
import { useMissedCallTaskDataTransformer } from "@/hooks/useMissedCallTaskDataTransformer";
import { CallSource } from "@/Enums/Call/call.enum";
import { useRelatedTaskDataTransformer } from "@/hooks/useRelatedTaskDataTransformer";
import "./CallCenterPage.css";

interface CurrentCall {
  uid: string;
  code: string;
  status: string;
  channel: string;
  resultCode: string;
}

interface Params {
  callSource?: string;
  selectedCallData?: any;
  setShowCreateCallDia?: React.Dispatch<React.SetStateAction<boolean>>;
  missedCallTaskData?: { taskId: number };
  handleCloseTaskTab?: () => void;
  relatedTaskData?: any;
}

const CallCenterPage = ({
  callSource,
  selectedCallData,
  setShowCreateCallDia,
  missedCallTaskData,
  handleCloseTaskTab,
  relatedTaskData,
}: Params) => {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [issuePreData, setIssuePreData] = useState<any[]>([]);
  const [currentCall, setCurrentCall] = useState<CurrentCall>({
    uid: "",
    code: "",
    status: "",
    channel: "",
    resultCode: "",
  });

  // URL parametrelerini okuma
  const [searchParams] = useSearchParams();
  const urlCallData = searchParams.get("callData");
  console.log("urlCallData", urlCallData);

  // URL'den gelen call data'sını parse etme
  const parsedCallData = useMemo(() => {
    if (urlCallData) {
      try {
        return JSON.parse(urlCallData);
      } catch (error) {
        console.error("URL call data parse error:", error);
        return null;
      }
    }
    return null;
  }, [urlCallData]);

  const transformedCallData = useCallDataTransformer(parsedCallData);

  const transformedMissedCallTaskData = useMissedCallTaskDataTransformer(
    callSource === CallSource.MISSED_CALL ? missedCallTaskData || { taskId: 0 } : { taskId: 0 },
  );

  const transdormedRelatedTaskData = useRelatedTaskDataTransformer(
    callSource === CallSource.ISSUE ? relatedTaskData : undefined,
  );

  useEffect(() => {
    if (selectedCallData) {
      setCurrentCall({
        uid: selectedCallData.uid || "",
        code: selectedCallData.code || "",
        status: selectedCallData.status || "",
        channel: selectedCallData.channel || "",
        resultCode: selectedCallData.resultCode || "",
      });
    }
  }, [selectedCallData]);

  return (
    <div className="call-center-container">
      <div className="call-center-cards-wrapper">
        <CallInformations
          selectedUser={selectedUser}
          setSelectedUser={setSelectedUser}
          callSource={callSource}
          phoneCallData={transformedCallData}
          selectedCallData={selectedCallData}
          missedCallTaskData={transformedMissedCallTaskData}
          relatedTaskData={transdormedRelatedTaskData}
        />
        {/* <CallWelcomeScreen /> */}
        <CallRecord
          callUserReferenceId={selectedUser?.referenceId}
          issuePreData={issuePreData}
          setIssuePreData={setIssuePreData}
          currentCall={currentCall}
          setCurrentCall={setCurrentCall}
          callSource={callSource}
          selectedCallData={selectedCallData}
          setShowCreateCallDia={setShowCreateCallDia}
          phoneCallData={transformedCallData}
          missedCallTaskData={transformedMissedCallTaskData}
          handleCloseTaskTab={handleCloseTaskTab}
          relatedTaskData={transdormedRelatedTaskData}
        />
        <CallOperations
          callUserReferenceId={selectedUser?.referenceId}
          issuePreData={issuePreData}
          setIssuePreData={setIssuePreData}
          currentCall={currentCall}
          setCurrentCall={setCurrentCall}
          phoneCallData={transformedCallData}
          callSource={callSource}
        />
      </div>
    </div>
  );
};

export default CallCenterPage;
