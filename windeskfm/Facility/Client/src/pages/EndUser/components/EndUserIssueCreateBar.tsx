import React, { Suspense, useState, lazy } from "react";
import useToast from "@/hooks/useToast";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Toolbar } from "primereact/toolbar";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { ProgressSpinner } from "primereact/progressspinner";
import { useAppSelector } from "@/app/hook";

const CreateIssueTaskFormForEndUser = lazy(
  () => import("@/pages/WorkSpaces/WorkOrder/Task/forms/IssueTaskForEndUser/CreateIssueTaskFormForEndUser"),
);
const CreateCallFormForEndUser = lazy(() => import("./createCall/CreateCallFormForEndUser"));
const CreateComplaintCallForm = lazy(() => import("./complaint/CreateComplaintCallForm"));

interface Params {
  handleRefreshIssues?: () => void;
  callRefetch?: () => void;
}

export default function EndUserIssueCreateBar({ handleRefreshIssues, callRefetch }: Params) {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const [showCreateIssueDia, setShowCreateIssueDia] = useState<boolean>(false);
  const [showCreateCallDia, setShowCreateCallDia] = useState<boolean>(false);
  const [showCreateComplaintDia, setShowCreateComplaintDia] = useState<boolean>(false);
  const sessionUser = useAppSelector((state) => state?.auth?.auth);
  const callCenterFlag = useFeatureFlag("call_center_enable");

  return (
    <div>
      {callCenterFlag && (
        <>
          <div className="flex justify-content-between align-items-center mb-4" style={{ marginTop: "1rem" }}>
            <h1 className="text-4xl font-bold m-0" style={{ color: "#1a1a1a" }}>
              {t("Welcome")},{" "}
              <span style={{ color: "#2c3e50" }}>
                {sessionUser?.firstName && sessionUser?.lastName
                  ? `${sessionUser.firstName} ${sessionUser.lastName}`
                  : sessionUser?.username || "User"}
              </span>
            </h1>
            {/* <div className="flex gap-2">
              <Button
                label={t("Reports")}
                icon="pi pi-chart-bar"
                className="p-button-outlined"
                style={{
                  backgroundColor: "white",
                  color: "#495057",
                  border: "1px solid #ced4da",
                }}
              />
            </div> */}
          </div>

          <div className="mb-4">
            <div className="grid">
              <div className="col-12 md:col-6">
                <div className="surface-card shadow-2 border-round p-4" style={{ height: "100%" }}>
                  <div className="flex align-items-start mb-3">
                    <div
                      className="flex align-items-center justify-content-center border-round"
                      style={{
                        width: "3rem",
                        height: "3rem",
                        backgroundColor: "#EBF5FF",
                      }}
                    >
                      <i className="pi pi-phone" style={{ fontSize: "1.5rem", color: "#2196F3" }}></i>
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="text-900 font-semibold text-xl mb-2">{t("Create New Call")}</div>
                    </div>
                  </div>
                  <Button
                    label={t("Create Call")}
                    className="p-button-primary w-full"
                    onClick={() => setShowCreateCallDia(true)}
                  />
                </div>
              </div>

              <div className="col-12 md:col-6 flex align-items-end justify-content-end">
                <Button
                  label={t("Create Complaint")}
                  icon="pi pi-exclamation-circle"
                  className="p-button-outlined p-button-danger"
                  style={{
                    fontSize: "1rem",
                    padding: "0.75rem 1.5rem",
                  }}
                  onClick={() => setShowCreateComplaintDia(true)}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {!callCenterFlag && (
        <div className="p-0">
          <Toolbar
            left={() => (
              <Button
                label={t("Create Issue")}
                title={t("Create Issue")}
                icon="pi pi-plus"
                className="p-button-rounded p-button-primary"
                onClick={() => setShowCreateIssueDia(true)}
              />
            )}
            style={{ marginBottom: "1rem" }}
          />
        </div>
      )}

      <Suspense
        fallback={
          <div className="flex justify-content-center align-items-center" style={{ minHeight: "200px" }}>
            <ProgressSpinner />
          </div>
        }
      >
        <CreateIssueTaskFormForEndUser
          showIssueTaskForm={showCreateIssueDia}
          setShowIssueTaskForm={setShowCreateIssueDia}
          selectedTaskType={TaskType.Issue}
          setShowTaskTypeForm={setShowCreateIssueDia}
          isMyWork={true}
          isFromHelpDesk={true}
          handleRefreshTaskLists={handleRefreshIssues}
        />

        <CreateCallFormForEndUser
          showCreateCallDia={showCreateCallDia}
          setShowCreateCallDia={setShowCreateCallDia}
          isMyWork={true}
          callRefetch={callRefetch}
        />

        <CreateComplaintCallForm
          showCreateCallDia={showCreateComplaintDia}
          setShowCreateCallDia={setShowCreateComplaintDia}
          isMyWork={true}
          callRefetch={callRefetch}
        />
      </Suspense>
    </div>
  );
}
