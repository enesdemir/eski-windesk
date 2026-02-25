import { useState, useEffect } from "react";
import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { SignumSlidingDialog, SignumToolbar } from "@/components/SignumComponents";
import { IssueTabLabel, TaskType, TabType } from "@/Enums/Workorder/workorder.enum";
import { HelpDeskTabType } from "./hooks/useGetTasks";
import { SourceModule, Customers } from "@/Enums/Common/common.enum";
import { Tooltip } from "primereact/tooltip";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import env from "@env";

import { EmailWebCallsTable } from "./components/call/EmailWebCallsTable";
import { NewIssuesTable } from "./components/NewIssuesTable";
import { MyIssuesTable } from "./components/MyIssuesTable";
import { CompletedIssuesTable } from "./components/CompletedIssuesTable";
import { OurIssuesTable } from "./components/OurIssuesTable";
import { AllOpenIssuesTable } from "./components/AllOpenIssuesTable";
import { ApproveIssuesTable } from "./components/ApproveIssuesTable";
import { WorkOrdersInMyGroupTable } from "./components/WorkOrdersInMyGroupTable";
import { IssuesWithCompletedWorkOrdersTable } from "./components/IssuesWithCompletedWorkOrdersTable";
import CreateIssueTaskForm from "../WorkSpaces/WorkOrder/Task/forms/IssueTask/CreateIssueTaskForm";
import CallCenterPage from "../CallCenter/CallCenterPage";
import { AppointmentIssuesTable } from "./components/appointmentIssues/AppointmentIssuesTable";
import { useAppSelector } from "@/app/hook";
import { MenuRole } from "@/Enums/User/user.enum";
import { CallSource, ProcessSource } from "@/Enums/Call/call.enum";
import { ComplaintCallsTable } from "./components/complaint/ComplaintCallsTable";
import { Annex22IssuesTable } from "./components/Annex22IssuesTable";

interface Params {
  sourceModule?: SourceModule;
}

const HelpDeskPage = ({ sourceModule = SourceModule.HelpDesk }: Params) => {
  const { t } = useTranslation(["common"]);

  const [showCreateIssueDia, setShowCreateIssueDia] = useState<boolean>(false);
  const [showCreateCallDia, setShowCreateCallDia] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [refetchTableData, setRefetchTableData] = useState(false);
  const [newlyCreatedIssue, setNewlyCreatedIssue] = useState<any>(null);
  const callCenterFlag = useFeatureFlag("call_center_enable");
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  // Initialize refresh handler - toggles refetch flag to trigger all child tables
  const handleRefreshTable = () => {
    setRefetchTableData((prev) => !prev);
  };

  const auth = useAppSelector((state) => state.auth);
  const sessionUserRoles = auth.auth.roles || [];
  const hasOperationUserRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationUser);
  const hasOperationManagerRole = sessionUserRoles.some((role: string) => role === MenuRole.OperationManager);

  useEffect(() => {
    // callCenterFlag var ve OperationUser rolü veya OperationManager rolü var ise email/web call listesini göremeyecek
    let initialIndex = 1;
    if (callCenterFlag) {
      if (hasOperationUserRole || hasOperationManagerRole) {
        initialIndex = 2;
      } else {
        initialIndex = 0;
      }
    }

    setActiveIndex(initialIndex);
  }, [callCenterFlag, hasOperationUserRole, hasOperationManagerRole]);

  const handleRefreshTaskLists = (createdIssue?: any, tabName?: HelpDeskTabType | TabType) => {
    setRefetchTableData(true);

    const getTabIndex = (tabName: HelpDeskTabType | TabType) => {
      if (callCenterFlag) {
        // callCenterFlag true: EmailWebCalls, OurIssues, MyIssues, AllOpenIssues, ApproveIssues, CompletedIssues...
        switch (tabName) {
          case HelpDeskTabType.MyIssues:
            return 3;
          case HelpDeskTabType.OurIssues:
            return 2;
          case HelpDeskTabType.ApproveIssues:
            return 5;
          case HelpDeskTabType.AllOpenIssues:
            return 4;
          case HelpDeskTabType.CompletedIssues:
            return 6;
          default:
            return 0; // EmailWebCalls
        }
      } else {
        // callCenterFlag false: NewIssues, OurIssues, MyIssues, AllOpenIssues, ApproveIssues, CompletedIssues...
        // (EmailWebCalls render edilmiyor ama TabView onu index 0'da sayıyor)
        switch (tabName) {
          case HelpDeskTabType.NewIssues:
            return 1;
          case HelpDeskTabType.OurIssues:
            return 2;
          case HelpDeskTabType.MyIssues:
            return 3;
          case HelpDeskTabType.AllOpenIssues:
            return 4;
          case HelpDeskTabType.ApproveIssues:
            return 5;
          case HelpDeskTabType.CompletedIssues:
            return 6;
          default:
            return 1; // NewIssues
        }
      }
    };

    if (tabName !== undefined) {
      setActiveIndex(getTabIndex(tabName));
    } else {
      setActiveIndex(callCenterFlag ? 0 : 1);
    }
    setNewlyCreatedIssue(createdIssue);
  };

  return (
    <div>
      {!hasOperationUserRole && !hasOperationManagerRole && (
        <div className="col-12 p-0">
          <SignumToolbar
            addTitle={callCenterFlag ? t("Create Call") : t("Create Issue")}
            handleAdd={() => {
              callCenterFlag ? setShowCreateCallDia(true) : setShowCreateIssueDia(true);
            }}
          />
        </div>
      )}
      <div style={{ position: "relative" }}>
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          {callCenterFlag && !hasOperationUserRole && !hasOperationManagerRole ? (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Email/Web Calls")}>
                  {t(IssueTabLabel.EmailWebCalls)}
                </span>
              }
            >
              <EmailWebCallsTable
                refetchTableData={refetchTableData}
                setRefetchTableData={setRefetchTableData}
                onRefresh={handleRefreshTable}
              />
            </TabPanel>
          ) : null}
          {!callCenterFlag ? (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("New Issues Title")}>
                  {t(IssueTabLabel.NewIssues)}
                </span>
              }
            >
              <NewIssuesTable
                setActiveIndex={setActiveIndex}
                refetchTableData={refetchTableData}
                setRefetchTableData={setRefetchTableData}
                newlyCreatedIssue={newlyCreatedIssue}
                setNewlyCreatedIssue={setNewlyCreatedIssue}
                handleRefreshTaskLists={handleRefreshTaskLists}
                sourceModule={sourceModule}
              />
            </TabPanel>
          ) : null}
          <TabPanel
            header={
              <span className="tab-tooltip" data-pr-tooltip={t("Our Issues Title")}>
                {t(IssueTabLabel.OurIssues)}
              </span>
            }
          >
            <OurIssuesTable
              setActiveIndex={setActiveIndex}
              refetchTableData={refetchTableData}
              setRefetchTableData={setRefetchTableData}
              handleRefreshTaskLists={handleRefreshTaskLists}
              sourceModule={sourceModule}
              newlyCreatedIssue={newlyCreatedIssue}
              setNewlyCreatedIssue={setNewlyCreatedIssue}
              onRefresh={handleRefreshTable}
            />
          </TabPanel>
          <TabPanel
            header={
              <span className="tab-tooltip" data-pr-tooltip={t("My Issues Title")}>
                {t(IssueTabLabel.MyIssues)}
              </span>
            }
          >
            <MyIssuesTable
              setActiveIndex={setActiveIndex}
              refetchTableData={refetchTableData}
              setRefetchTableData={setRefetchTableData}
              newlyCreatedIssue={newlyCreatedIssue}
              setNewlyCreatedIssue={setNewlyCreatedIssue}
              sourceModule={sourceModule}
              handleRefreshTaskLists={handleRefreshTaskLists}
              onRefresh={handleRefreshTable}
            />
          </TabPanel>

          <TabPanel
            header={
              <span className="tab-tooltip" data-pr-tooltip={t("All Open Issues Title")}>
                {t(IssueTabLabel.AllOpenIssues)}
              </span>
            }
          >
            <AllOpenIssuesTable
              setActiveIndex={setActiveIndex}
              refetchTableData={refetchTableData}
              setRefetchTableData={setRefetchTableData}
              sourceModule={sourceModule}
              onRefresh={handleRefreshTable}
            />
          </TabPanel>

          <TabPanel
            header={
              <span className="tab-tooltip" data-pr-tooltip={t("Pending Issues Title")}>
                {t(IssueTabLabel.ApproveIssues)}
              </span>
            }
          >
            <ApproveIssuesTable
              setActiveIndex={setActiveIndex}
              refetchTableData={refetchTableData}
              setRefetchTableData={setRefetchTableData}
              handleRefreshTaskLists={handleRefreshTaskLists}
              sourceModule={sourceModule}
              onRefresh={handleRefreshTable}
            />
          </TabPanel>

          <TabPanel
            header={
              <span className="tab-tooltip" data-pr-tooltip={t("Completed Issues Title")}>
                {t(IssueTabLabel.CompletedIssues)}
              </span>
            }
          >
            <CompletedIssuesTable
              setActiveIndex={setActiveIndex}
              refetchTableData={refetchTableData}
              setRefetchTableData={setRefetchTableData}
              sourceModule={sourceModule}
              onRefresh={handleRefreshTable}
            />
          </TabPanel>

          {callCenterFlag ? (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Appointment Issues")}>
                  {t(IssueTabLabel.AppointmentIssues)}
                </span>
              }
            >
              <AppointmentIssuesTable
                processSource={ProcessSource.HELP_DESK}
                refetchTableData={refetchTableData}
                setRefetchTableData={setRefetchTableData}
                onRefresh={handleRefreshTable}
              />
            </TabPanel>
          ) : null}

          {callCenterFlag && !hasOperationUserRole && !hasOperationManagerRole ? (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Complaint Calls")}>
                  {t(IssueTabLabel.ComplaintCalls)}
                </span>
              }
            >
              <ComplaintCallsTable
                refetchTableData={refetchTableData}
                setRefetchTableData={setRefetchTableData}
                onRefresh={handleRefreshTable}
              />
            </TabPanel>
          ) : null}

          {callCenterFlag && !hasOperationUserRole && !hasOperationManagerRole ? (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Annex 22 Issues")}>
                  {t(IssueTabLabel.Annex22Issues)}
                </span>
              }
            >
              <Annex22IssuesTable
                setActiveIndex={setActiveIndex}
                setRefetchTableData={setRefetchTableData}
                refetchTableData={refetchTableData}
                sourceModule={sourceModule}
                onRefresh={handleRefreshTable}
              />
            </TabPanel>
          ) : null}

          {customerCode === Customers.IFM && (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Issues with Completed Work Orders Title")}>
                  {t(IssueTabLabel.IssuesWithCompletedWorkOrders)}
                </span>
              }
            >
              <IssuesWithCompletedWorkOrdersTable
                setActiveIndex={setActiveIndex}
                setRefetchTableData={setRefetchTableData}
                refetchTableData={refetchTableData}
                handleRefreshTaskLists={handleRefreshTaskLists}
                sourceModule={sourceModule}
              />
            </TabPanel>
          )}

          {customerCode === Customers.IFM && (
            <TabPanel
              header={
                <span className="tab-tooltip" data-pr-tooltip={t("Work Orders Directed to My Group Title")}>
                  {t(IssueTabLabel.WorkOrdersInMyGroup)}
                </span>
              }
            >
              <WorkOrdersInMyGroupTable
                setActiveIndex={setActiveIndex}
                setRefetchTableData={setRefetchTableData}
                refetchTableData={refetchTableData}
                sourceModule={sourceModule}
              />
            </TabPanel>
          )}
        </TabView>
      </div>

      <CreateIssueTaskForm
        showIssueTaskForm={showCreateIssueDia}
        setShowIssueTaskForm={setShowCreateIssueDia}
        selectedTaskType={TaskType.Issue}
        setShowTaskTypeForm={setShowCreateIssueDia}
        isMyWork={true}
        handleRefreshTaskLists={handleRefreshTaskLists}
        isFromHelpDesk={true}
        sourceModule={sourceModule}
      />

      <SignumSlidingDialog
        show={showCreateCallDia}
        setShow={setShowCreateCallDia}
        modal={false}
        dialogStyle={{ width: "100%", height: "100%" }}
        onHide={() => {
          setShowCreateCallDia(false);
        }}
      >
        <CallCenterPage callSource={CallSource.HELP_DESK} setShowCreateCallDia={setShowCreateCallDia} />
      </SignumSlidingDialog>
    </div>
  );
};

export default HelpDeskPage;
