import { useState, useEffect } from "react";
import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { SignumToolbar } from "@/components/SignumComponents";
import { IssueTabLabel, TaskType, TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "./hooks/useGetIdCardTasks";
import { Tooltip } from "primereact/tooltip";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import env from "@env";

import { MyIdCardTable } from "./components/MyIdCardTable";
import { CompletedIdCardTable } from "./components/CompletedIdCardTable";
import { OurIdCardTable } from "./components/OurIdCardTable";
import { ApproveIdCardTable } from "./components/ApproveIdCardTable";
import { useAppSelector } from "@/app/hook";
import { MenuRole } from "@/Enums/User/user.enum";
import CreateIdCardForm from "./components/createIdCard/CreateIdCardForm";
import { RejectedIdCardTable } from "./components/RejectedIdCardTable";

const IdCardPage = () => {
  const { t } = useTranslation(["common"]);

  const [showCreateIdCardDia, setShowCreateIdCardDia] = useState<boolean>(false);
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
        case HelpDeskTabType.ApproveIssues:
          return 2;
        case HelpDeskTabType.CompletedIssues:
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
      {!hasOperationUserRole && !hasOperationManagerRole && (
        <div className="col-12 p-0">
          <SignumToolbar
            addTitle={t("Create Card Print")}
            handleAdd={() => {
              setShowCreateIdCardDia(true);
            }}
          />
        </div>
      )}
      <Tooltip target=".tab-tooltip" className="custom-tooltip" position="bottom" />

      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("My Issues Title")}>
              {t(IssueTabLabel.MyIssues)}
            </span>
          }
        >
          <MyIdCardTable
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
              {t(IssueTabLabel.OurIssues)}
            </span>
          }
        >
          <OurIdCardTable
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
              {t(IssueTabLabel.ApproveIssues)}
            </span>
          }
        >
          <ApproveIdCardTable
            setActiveIndex={setActiveIndex}
            refetchTableData={refetchTableData}
            setRefetchTableData={setRefetchTableData}
            handleRefreshTaskLists={handleRefreshTaskLists}
          />
        </TabPanel>

        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Completed Issues Title")}>
              {t(IssueTabLabel.CompletedIssues)}
            </span>
          }
        >
          <CompletedIdCardTable setActiveIndex={setActiveIndex} setRefetchTableData={setRefetchTableData} />
        </TabPanel>
        <TabPanel
          header={
            <span className="tab-tooltip" data-pr-tooltip={t("Rejected Issues Title")}>
              {t(IssueTabLabel.RejectedIssues)}
            </span>
          }
        >
          <RejectedIdCardTable setActiveIndex={setActiveIndex} setRefetchTableData={setRefetchTableData} />
        </TabPanel>
      </TabView>

      <CreateIdCardForm
        showAdditionalServiceForm={showCreateIdCardDia}
        setShowAdditionalServiceForm={setShowCreateIdCardDia}
        selectedTaskType={TaskType.AdditionalSupport}
        isMyWork={true}
        handleRefreshTaskLists={handleRefreshTaskLists}
      />
    </div>
  );
};

export default IdCardPage;
