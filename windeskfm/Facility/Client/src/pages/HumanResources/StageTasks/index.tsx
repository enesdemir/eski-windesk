import React, { useMemo, useState, useEffect, useRef } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { InputTextarea } from "primereact/inputtextarea";
import { useSelector } from "react-redux";
// @ts-ignore: store type import varies by app setup
import { RootState } from "../../../store";
import { useGetMyPendingStagesQuery } from "../../../graphql/queries/employee/jobApplicationFlow.queries.hooks";
import { useApproveStageMutation } from "../../../graphql/mutations/employee/jobApplicationFlow.mutation.hooks";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog } from "../../../components/SignumComponents/SignumGeneralDialog";
import { useGetApplicationStageHistoryQuery } from "../../../graphql/queries/employee/jobApplicationFlow.queries.hooks";
import { useJobApplicationDocumentsQuery } from "../../../graphql/queries/employee/jobApplication.queries.general.hooks";
import { ApplicantDetails } from "./ApplicantDetails";
import { StageHistoryTimeline } from "./StageHistoryTimeline";
import { DecisionActions } from "./DecisionActions";
import { Decision } from "@/graphql/types/employee.types";
import { useEmployeeCreateMutation } from "@/graphql/mutations/employee/employee.mutation.hooks";
import { useAddEmployeeVirtualMutation } from "@/graphql/mutations/user/addUser.mutations.hooks";

export default function StageTasks() {
  const { t } = useTranslation();
  const auth = useSelector((state: RootState) => state.auth.auth);
  const reviewerId = auth.id; // Keycloak subject mapped as VirtualUser.uid in backend
  const { data, loading, refetch } = useGetMyPendingStagesQuery({
    variables: { reviewerId },
    skip: !reviewerId,
    fetchPolicy: "network-only",
  });

  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [comments, setComments] = useState("");
  const [score, setScore] = useState<number | undefined>(undefined);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<"APPROVED" | "REJECTED" | null>(null);

  const [approveStage, { loading: approving }] = useApproveStageMutation();
  const [employeeCreate] = useEmployeeCreateMutation();
  const [addEmployeeVirtualMutation] = useAddEmployeeVirtualMutation();
  const createdForAppIdsRef = useRef<Set<string>>(new Set());

  const stages = useMemo(() => data?.getMyPendingStages ?? [], [data]);
  const selectedStage = useMemo(() => stages.find((s: any) => s.uid === selectedStageId), [stages, selectedStageId]);

  // Load application stage history when a stage is selected
  const applicationId = selectedStage?.application?.uid as string | undefined;
  const {
    data: historyData,
    loading: historyLoading,
    refetch: refetchHistory,
  } = useGetApplicationStageHistoryQuery({
    variables: { applicationId: applicationId as any },
    skip: !applicationId,
    fetchPolicy: "network-only",
  });

  const stageHistory = useMemo(() => historyData?.getApplicationStageHistory ?? [], [historyData]);

  // Determine if the final stage is completed to hide action buttons
  const isFinalStageCompleted = useMemo(() => {
    const list = (stageHistory as any[]) || [];
    if (!list.length) return false;
    const maxLevel = Math.max(...list.map((s: any) => s?.level ?? 0));
    const last = list.find((s: any) => (s?.level ?? 0) === maxLevel);
    return last?.status === "COMPLETED";
  }, [stageHistory]);

  // Documents fetched via general schema (same pattern as JobApplicationDocumentTab)
  const { data: docsData, loading: docsLoading } = useJobApplicationDocumentsQuery({
    variables: {
      where: { uid: applicationId as any },
      documentsWhere2: {
        isDeleted: false,
        uid_NOT: null,
      },
    },
    skip: !applicationId,
    fetchPolicy: "network-only",
  });
  const documents = useMemo(() => (docsData?.applications?.[0]?.documents as any[]) || [], [docsData]);

  const onApprove = async (decision: Decision) => {
    if (!selectedStage?.uid || !reviewerId) return;
    await approveStage({
      variables: {
        stageId: selectedStage.uid,
        reviewerId,
        decision,
        comments: comments || undefined,
        score: (typeof score === "number" ? score : undefined) as any,
      },
    });
    setComments("");
    setScore(undefined);
    setSelectedStageId(null);
    setDialogVisible(false);
    setPendingDecision(null);
    await refetch();

    // After approval, if final stage is completed, create employee once per application
    try {
      const appId = selectedStage?.application?.uid as string | undefined;
      if (!appId || createdForAppIdsRef.current.has(appId)) return;

      const refreshed = await refetchHistory({ applicationId: appId as any });
      const historyList: any[] = refreshed?.data?.getApplicationStageHistory ?? [];
      if (!historyList.length) return;
      const maxLevel = Math.max(...historyList.map((s: any) => s?.level ?? 0));
      const last = historyList.find((s: any) => (s?.level ?? 0) === maxLevel);
      const isCompleted = last?.status === "COMPLETED";
      if (!isCompleted) return;

      const application = historyList?.[0]?.application as any;
      if (!application) return;
      const applicant = application?.applicant || {};

      const payload: any = {
        employeeInput: {
          employeePropsInput: {
            employeeCategoryStr: "1-1-0",
            firstName: applicant?.firstName || "",
            firstName_ar: "",
            lastName: applicant?.lastName || "",
            lastName_ar: "",
            jobTitle: application?.targetPosition || application?.targetPositionType || "",
            jobTitle_ar: "",
            email: applicant?.email || "",
            company: "Emlak",
            department: "",
            phone: applicant?.phone || "",
          },
          employeeStatu: "EmployeeStatu1",
        },
      };

      const createRes = await employeeCreate({ variables: payload });
      try {
        const created = (createRes as any)?.data?.employeeCreate?.[0];
        if (created?.uid) {
          const newVirtualEmployee: any = {
            addEmployeeInput: {
              pid: created?.pid,
              pidOrder: created?.pidOrder,
              referenceId: created?.uid,
              referenceLabel: ["Employee"],
            },
          };
          await addEmployeeVirtualMutation({ variables: newVirtualEmployee });
        }
      } catch (_) {
        // ignore virtual creation errors for now
      }
      createdForAppIdsRef.current.add(appId);
    } catch (_) {
      // ignore silently for now
    }
  };

  return (
    <div className="grid">
      <div className="col-12 lg:col-5">
        <Card title={t("My In-Progress Reviews")}>
          <div className="flex flex-column gap-2">
            {loading && <div>{t("Loading...")}</div>}
            {!loading && stages.length === 0 && <div>{t("No pending stages")}</div>}
            {!loading &&
              stages.map((st: any) => (
                <button
                  key={st.uid}
                  className={`p-link p-2 border-1 border-round surface-border text-left ${selectedStageId === st.uid ? "surface-200" : "surface-card"}`}
                  onClick={() => setSelectedStageId(st.uid)}
                >
                  <div className="font-semibold">{t(st.name)}</div>
                  <div className="text-500 text-sm">
                    {st.application?.applicationNumber} • {st.application?.applicant?.firstName}{" "}
                    {st.application?.applicant?.lastName}
                  </div>
                </button>
              ))}
          </div>
        </Card>
      </div>
      <div className="col-12 lg:col-7">
        <Card
          title={t("Stage & Application Details")}
          subTitle={selectedStage?.name ? (t(selectedStage.name) as any) : t("Select a stage to see details")}
        >
          {selectedStage && (
            <div className="flex flex-column gap-3">
              <ApplicantDetails
                application={historyData?.getApplicationStageHistory?.[0]?.application}
                documents={documents}
              />

              {/* Timeline of stages for the application (only up to current stage) */}
              <div>
                <div className="text-500 text-sm mb-2">{t("Stage History")}</div>
                {historyLoading ? (
                  <div>{t("Loading...")}</div>
                ) : (
                  <StageHistoryTimeline
                    stages={stageHistory as any[]}
                    currentLevel={(selectedStage?.level ?? undefined) as number | undefined}
                  />
                )}
              </div>
              {!isFinalStageCompleted && (
                <DecisionActions
                  onApprove={() => {
                    setPendingDecision("APPROVED");
                    setDialogVisible(true);
                  }}
                  onReject={() => {
                    setPendingDecision("REJECTED");
                    setDialogVisible(true);
                  }}
                />
              )}
            </div>
          )}
        </Card>
      </div>
      <StageDecisionDialog
        visible={dialogVisible}
        setVisible={setDialogVisible}
        decision={pendingDecision}
        onSubmit={() => {
          if (pendingDecision && comments.trim()) {
            onApprove(pendingDecision as any);
          }
        }}
        comments={comments}
        setComments={(v: any) => setComments(v as any)}
        loading={approving}
      />
    </div>
  );
}

// Approval / Rejection Dialog
export function StageDecisionDialog({
  visible,
  setVisible,
  decision,
  onSubmit,
  comments,
  setComments,
  loading,
}: {
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  decision: "APPROVED" | "REJECTED" | null;
  onSubmit: () => void;
  comments: string;
  setComments: (v: string) => void;
  loading: boolean;
}) {
  const { t } = useTranslation();
  return (
    <SignumGeneralDialog
      show={visible}
      setShow={setVisible}
      dialogIdentifier="stage-decision"
      title={decision === "REJECTED" ? t("Confirm Rejection") : t("Confirm Approval")}
      handleSubmit={onSubmit}
      submitButtonLoading={loading}
      submitButtonDisabled={!comments.trim()}
      footer={
        <div className="flex gap-2 justify-content-end w-full">
          <Button label={t("Cancel")} className="p-button-text" onClick={() => setVisible(false)} />
        </div>
      }
    >
      <div className="flex flex-column gap-2">
        <div className="text-700">
          {decision === "REJECTED"
            ? t("Please confirm you want to reject this stage.")
            : t("Please confirm you want to approve this stage.")}
        </div>
        <label className="text-sm text-500">
          {t("Notes")} <span className="text-red-500">*</span>
        </label>
        <InputTextarea
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          rows={5}
          autoResize
          className={!comments.trim() ? "p-invalid" : ""}
          placeholder={t("Please enter your notes")}
        />
        {!comments.trim() && <small className="text-red-500">{t("Notes are required")}</small>}
      </div>
    </SignumGeneralDialog>
  );
}

// Minimal node styles (inspired by FlowEditor)
// Using a style tag here to keep component self-contained
// eslint-disable-next-line @next/next/no-css-tags
<style>{`
.flow-row { display: flex; align-items: center; gap: 1rem; overflow-x: auto; padding: 0.5rem 0.25rem; }
.row-item { display: flex; align-items: center; gap: 1rem; }
.node { display: flex; flex-direction: column; align-items: center; min-width: 140px; }
.node-circle { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:600; font-size:.9rem; box-shadow: 0 6px 16px rgba(0,0,0,.12); border:2px solid rgba(255,255,255,.2); }
.node-inprogress .node-circle { background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-600) 100%); }
.node-completed .node-circle { background: linear-gradient(135deg, var(--teal-400) 0%, var(--teal-600) 100%); }
.node-label { margin-top: .35rem; font-weight: 600; color: var(--text-color); text-align:center; }
.node-meta { margin-top: .15rem; display:flex; gap:.25rem; }
.h-connector { position: relative; width: clamp(80px, 10vw, 140px); height: 2px; background: linear-gradient(90deg, var(--surface-200), var(--surface-400)); display:flex; align-items:center; justify-content:center; }
.h-connector .h-line { width:100%; height:2px; }
.h-connector .h-arrow { position:absolute; right:-6px; width:0; height:0; border-top:6px solid transparent; border-bottom:6px solid transparent; border-left:8px solid var(--surface-border); }
@media (max-width: 768px) { .node { min-width: 120px; } }
`}</style>;
