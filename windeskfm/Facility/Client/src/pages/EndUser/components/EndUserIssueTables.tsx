import { TabPanel, TabView } from "primereact/tabview";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { EndUserCompletedIssues } from "./EndUserCompletedIssues";
import { useAppSelector } from "@/app/hook";
import { EndUserOpenIssues } from "./EndUserOpenIssues";
import { EndUserOpenIssuesDV } from "./EndUserOpenIssuesDV";
import { EndUserCompletedIssuesDV } from "./EndUserCompletedIssuesDV";

interface Params {
  // checkRefetchStatus: () => boolean;
  refetchTableData: boolean;
  handleSetRefetchTableData: (status: boolean) => void;
  // handleSetRefreshStatus: (status: boolean) => void;
}

export default function EndUserIssueTables({ refetchTableData, handleSetRefetchTableData }: Params) {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const sessionUserId = auth?.auth?.id || "";

  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div>
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
        <TabPanel header={t("My Open Requests")}>
          <EndUserOpenIssuesDV
            setActiveIndex={setActiveIndex}
            sessionUser={sessionUserId}
            refetchTableData={refetchTableData}
            handleSetRefetchTableData={handleSetRefetchTableData}
          />
        </TabPanel>

        <TabPanel header={t("My Completed Requests")}>
          <EndUserCompletedIssuesDV setActiveIndex={setActiveIndex} sessionUser={sessionUserId} />
        </TabPanel>
      </TabView>
    </div>
  );
}
