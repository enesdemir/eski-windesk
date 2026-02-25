import React, { useState, useEffect } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { FlowEditor } from "./components/FlowEditor";
import { StageForm } from "./components/StageForm";
import { ReviewerForm } from "./components/ReviewerForm";
import { StageFlow, ApprovalStage, VirtualUser } from "./types";
import {
  useGetStageFlowsQuery,
  useGetStageFlowStagesLazyQuery,
} from "../../../graphql/queries/employee/jobApplicationFlow.queries.hooks";
import {
  useCreateStageFlowMutation,
  useAddStageToFlowMutation, 
  useUpdateStageTemplateMutation,
  useRemoveStageFromFlowMutation,
} from "../../../graphql/mutations/employee/jobApplicationFlow.mutation.hooks";

const JobApplicationFlow = () => {
  const { t } = useTranslation();
  const { data: flowsData, loading: flowsLoading, refetch: refetchFlows } = useGetStageFlowsQuery();
  const [selectedFlow, setSelectedFlow] = useState<StageFlow | null>(null);
  const [stages, setStages] = useState<ApprovalStage[]>([]);
  const [showFlowForm, setShowFlowForm] = useState(false);
  const [showStageForm, setShowStageForm] = useState(false);
  const [showReviewerForm, setShowReviewerForm] = useState(false);
  const [editingStage, setEditingStage] = useState<ApprovalStage | null>(null);
  const [afterStageId, setAfterStageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);
  const [fetchStages, { data: stagesData, loading: stagesLoading, refetch: refetchStages }] =
    useGetStageFlowStagesLazyQuery();
  const [createStageFlowMutation] = useCreateStageFlowMutation();
  const [addStageToFlowMutation] = useAddStageToFlowMutation();
  const [updateStageTemplateMutation] = useUpdateStageTemplateMutation();
  const [removeStageFromFlowMutation] = useRemoveStageFromFlowMutation();

  // Auto-select the only flow (single flow policy)
  useEffect(() => {
    const list = (flowsData?.getStageFlows as unknown as StageFlow[]) || [];
    if (list.length === 1 && !selectedFlow) {
      setSelectedFlow(list[0]);
    }
  }, [flowsData, selectedFlow]);

  // Load stages when flow is selected
  useEffect(() => {
    if (selectedFlow) {
      fetchStages({ variables: { stageFlowId: selectedFlow.uid } });
    }
  }, [selectedFlow]);

  useEffect(() => {
    if (stagesData?.getStageFlowStages) {
      setStages(stagesData.getStageFlowStages as unknown as ApprovalStage[]);
    }
  }, [stagesData]);

  const flows = (flowsData?.getStageFlows as unknown as StageFlow[]) || [];

  const loadFlows = async () => {
    await refetchFlows();
  };

  const loadStages = async (flowId: string) => {
    await fetchStages({ variables: { stageFlowId: flowId } });
  };

  const createFlow = async (flowData: Partial<StageFlow>) => {
    try {
      setLoading(true);
      // Only allow fields defined by StageFlowInput
      const sanitizedFlow = {
        name: flowData.name as string,
        description: flowData.description ?? null,
        version: flowData.version ?? "1.0",
        isActive: flowData.isActive ?? true,
        isDefault: flowData.isDefault ?? false,
      };
      const { errors } = await createStageFlowMutation({ variables: { flow: sanitizedFlow as any } });
      if (errors && errors.length) {
        throw new Error(errors[0].message);
      }

      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Flow created successfully"),
      });

      setShowFlowForm(false);
      loadFlows();
    } catch (error) {
      console.error("Error creating flow:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to create flow"),
      });
    } finally {
      setLoading(false);
    }
  };

  const addStageToFlow = async (stageData: Partial<ApprovalStage>) => {
    if (!selectedFlow || !afterStageId) return;

    try {
      setLoading(true);
      const { errors } = await addStageToFlowMutation({
        variables: {
          stageFlowId: selectedFlow.uid,
          afterStageId: afterStageId,
          stage: {
            stageFlowId: selectedFlow.uid,
            name: stageData.name as string,
            description: stageData.description,
            requiredApprovals: stageData.requiredApprovals || 1,
            requiresAllApprovals: stageData.requiresAllApprovals ?? true,
            evaluationCriteria: stageData.evaluationCriteria || [],
            assignedReviewers: (stageData.assignedReviewers as any) || [],
          },
        },
      });
      if (errors && errors.length) {
        throw new Error(errors[0].message);
      }

      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Stage added successfully"),
      });

      setShowStageForm(false);
      setAfterStageId(null);
      loadStages(selectedFlow.uid);
    } catch (error) {
      console.error("Error adding stage:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to add stage"),
      });
    } finally {
      setLoading(false);
    }
  };

  const updateStage = async (stageData: Partial<ApprovalStage>) => {
    if (!editingStage) return;

    try {
      setLoading(true);
      const { errors } = await updateStageTemplateMutation({
        variables: {
          stageId: editingStage.uid,
          stage: {
            name: stageData.name as string,
            description: stageData.description,
            requiredApprovals: stageData.requiredApprovals || 1,
            requiresAllApprovals: stageData.requiresAllApprovals ?? true,
            evaluationCriteria: stageData.evaluationCriteria || [],
            assignedReviewers: (stageData.assignedReviewers as any) || [],
            stageFlowId: selectedFlow?.uid || "",
          },
        },
      });
      if (errors && errors.length) {
        throw new Error(errors[0].message);
      }

      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Stage updated successfully"),
      });

      setShowStageForm(false);
      setEditingStage(null);
      if (selectedFlow) {
        loadStages(selectedFlow.uid);
      }
    } catch (error) {
      console.error("Error updating stage:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update stage"),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStageAfter = (stageId: string) => {
    setAfterStageId(stageId);
    setEditingStage(null);
    setShowStageForm(true);
  };

  const handleEditStage = (stage: ApprovalStage) => {
    setEditingStage(stage);
    setAfterStageId(null);
    setShowStageForm(true);
  };

  const handleAddReviewer = (stage: ApprovalStage) => {
    setEditingStage(stage);
    setShowReviewerForm(true);
  };

  const removeStage = async (stageId: string) => {
    if (!selectedFlow) return;

    try {
      setLoading(true);
      const { errors } = await removeStageFromFlowMutation({
        variables: {
          stageFlowId: selectedFlow.uid,
          stageId: stageId,
        },
      });
      if (errors && errors.length) {
        throw new Error(errors[0].message);
      }

      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Stage deleted successfully"),
      });

      setShowStageForm(false);
      setEditingStage(null);
      loadStages(selectedFlow.uid);
    } catch (error: any) {
      console.error("Error removing stage:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error?.message || t("Failed to delete stage"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-application-flow">
      <Toast ref={toast} />

      <Card title={t("Job Application Flow")} className="mb-4">
        <div className="flex justify-content-between align-items-center mb-4">
          {/* Create button shows only if no flow exists */}
          {flows.length === 0 && (
            <Button
              label={t("Create New Flow")}
              icon="pi pi-plus"
              onClick={() => setShowFlowForm(true)}
              className="p-button-outlined"
            />
          )}
          {selectedFlow && (
            <div className="flex align-items-center gap-2">
              <Tag
                value={selectedFlow.isActive ? t("Active") : t("Inactive")}
                severity={selectedFlow.isActive ? "success" : "danger"}
              />
              <Tag value={`v${selectedFlow.version}`} severity="info" />
            </div>
          )}
        </div>

        {selectedFlow && (
          <div className="flow-info mb-4">
            <h4>{selectedFlow.name}</h4>
            <p className="text-color-secondary">{selectedFlow.description}</p>
          </div>
        )}
      </Card>

      {selectedFlow && (
        <FlowEditor
          stages={stages}
          onAddStageAfter={handleAddStageAfter}
          onEditStage={handleEditStage}
          onAddReviewer={handleAddReviewer}
          loading={loading || flowsLoading || stagesLoading}
        />
      )}

      {/* Flow Creation Dialog (Signum) */}
      <Dialog
        visible={showFlowForm}
        onHide={() => setShowFlowForm(false)}
        header={t("Create New Flow")}
        style={{ width: "60vw" }}
        closable={false}
        icons={() => (
          <>
            <Button
              className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
              icon="pi pi-check"
              onClick={() => {
                window.dispatchEvent(new CustomEvent("flow-save"));
              }}
              title={t("Submit")}
            />
            <Button
              className="p-button p-component p-button-icon-only p-button-rounded p-button-danger mr-2"
              icon="pi pi-times"
              onClick={() => setShowFlowForm(false)}
              title={t("Cancel")}
            />
          </>
        )}
      >
        <StageForm
          formId="flow-create-form"
          onSubmit={createFlow}
          onCancel={() => setShowFlowForm(false)}
          isFlowForm={true}
        />
      </Dialog>

      {/* Stage Creation/Edit Dialog (PrimeReact) */}
      <Dialog
        visible={showStageForm}
        onHide={() => setShowStageForm(false)}
        header={editingStage ? t("Edit Stage") : t("Add New Stage")}
        style={{ width: "60vw" }}
        closable={false}
        icons={() => (
          <>
            <Button
              className="p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2"
              icon="pi pi-check"
              onClick={() => {
                console.log("JobApplicationFlow: handleSubmit called - Dispatching stage-save event");
                window.dispatchEvent(new CustomEvent("stage-save"));
              }}
              title={editingStage ? t("Update") : t("Create")}
            />
            <Button
              className="p-button p-component p-button-icon-only p-button-rounded p-button-danger mr-2"
              icon="pi pi-times"
              onClick={() => setShowStageForm(false)}
              title={t("Cancel")}
            />
          </>
        )}
      >
        <StageForm
          formId="stage-create-form"
          stage={editingStage}
          onSubmit={editingStage ? updateStage : addStageToFlow}
          onCancel={() => setShowStageForm(false)}
          onDelete={editingStage ? removeStage : undefined}
          stageFlowId={selectedFlow?.uid}
        />
      </Dialog>

      {/* Reviewer Assignment Dialog (Signum) */}
      <SignumGeneralDialog
        show={showReviewerForm}
        onHide={() => setShowReviewerForm(false)}
        title={t("Assign Reviewers")}
        handleSubmit={() => window.dispatchEvent(new CustomEvent("reviewer-save"))}
        dialogStyle={{ width: "50vw" }}
      >
        <ReviewerForm
          stage={editingStage}
          onSubmit={() => {
            setShowReviewerForm(false);
            if (selectedFlow) {
              loadStages(selectedFlow.uid);
            }
          }}
          onCancel={() => setShowReviewerForm(false)}
        />
      </SignumGeneralDialog>
    </div>
  );
};

export default JobApplicationFlow;
