import { useState } from "react";
import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { TabType, ComplaintTabLabel } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "./hooks/useGetComplaintTasks";
import { Tooltip } from "primereact/tooltip";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import env from "@env";

import { MyComplaintTable } from "./components/MyComplaintTable";
import { CompletedComplaintTable } from "./components/CompletedComplaintTable";
import { OurComplaintTable } from "./components/OurComplaintTable";
import { ApproveComplaintTable } from "./components/ApproveComplaintTable";
import { useAppSelector } from "@/app/hook";
import { MenuRole } from "@/Enums/User/user.enum";
import { RejectedComplaintTable } from "./components/RejectedComplaintTable";

const ComplaintListPage = () => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [refetchTableData, setRefetchTableData] = useState(false);
  const [newlyCreatedIssue, setNewlyCreatedIssue] = useState<any>(null);
  const callCenterFlag = useFeatureFlag("call_center_enable");
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  const auth = useAppSelector((state) => state.auth);
  const sessionUserRoles = auth.auth.roles || [];
  const hasOperationUserRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationUser);
  const hasOperationManagerRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationManager);

  const handleRefreshTaskLists = (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => {
    setRefetchTableData(true);

    const getTabIndex = (tabName: HelpDeskTabType | TabType) => {
      switch (tabName) {
        case "myWork":
          return 0;
        case "ourWork":
          return 1;
        case "approveWorkOrders":
          return 2;
        case "finishedWorks":
          return 3;
        default:
          return 0;
      }
    };

    if (tabName !== undefined) {
      setActiveIndex(getTabIndex(tabName));
    } else {
      setActiveIndex(0);
    }
    setNewlyCreatedIssue(createdIssue);
  };

  return (
    <div>
      <Tooltip target=".tab-tooltip" className="custom-tooltip" position="bottom" />

      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("My Issues Title")}>
              {t(ComplaintTabLabel.MyComplaints)}
            </span>
          }
        >
          <MyComplaintTable
            setActiveIndex={setActiveIndex}
            setRefetchTableData={setRefetchTableData}
            newlyCreatedIssue={newlyCreatedIssue}
            setNewlyCreatedIssue={setNewlyCreatedIssue}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        </TabPanel>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Our Issues Title")}>
              {t(ComplaintTabLabel.OurComplaints)}
            </span>
          }
        >
          <OurComplaintTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            handleRefreshTaskLists={handleRefreshTaskLists}
            newlyCreatedIssue={newlyCreatedIssue}
            setNewlyCreatedIssue={setNewlyCreatedIssue}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Pending Issues Title")}>
              {t(ComplaintTabLabel.ApproveComplaitns)}
            </span>
          }
        >
          <ApproveComplaintTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Completed Issues Title")}>
              {t(ComplaintTabLabel.CompletedComplaints)}
            </span>
          }
        >
          <CompletedComplaintTable setActiveIndex={setActiveIndex} setRefetchTableData={setRefetchTableData} />
        </TabPanel>
        {/* <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Rejected Issues Title")}>
              {t(IssueTabLabel.RejectedIssues)}
            </span>
          }
        >
          <RejectedComplaintTable setActiveIndex={setActiveIndex} setRefetchTableData={setRefetchTableData} />
        </TabPanel> */}
      </TabView>
    </div>
  );
};

export default ComplaintListPage;
