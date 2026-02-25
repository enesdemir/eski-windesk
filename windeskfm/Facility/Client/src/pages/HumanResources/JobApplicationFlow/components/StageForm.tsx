import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Chips } from "primereact/chips";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { ApprovalStage, StageFlowInput, ApprovalStageTemplateInput } from "../types";

interface StageFormProps {
  stage?: ApprovalStage | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  onDelete?: (stageId: string) => void;
  stageFlowId?: string;
  isFlowForm?: boolean;
  formId?: string; // optional, ignored; kept for compatibility
  hideFooterButtons?: boolean; // optional, ignored; kept for compatibility
}

export const StageForm: React.FC<StageFormProps> = ({
  stage,
  onSubmit,
  onCancel,
  onDelete,
  stageFlowId,
  isFlowForm = false,
  formId,
}) => {
  const { t } = useTranslation();
  const submittingRef = useRef(false);

  const [formData, setFormData] = useState<any>({
    name: "",
    description: "",
    requiredApprovals: 1,
    requiresAllApprovals: true,
    evaluationCriteria: [],
    isActive: true,
    isDefault: false,
    version: "1.0",
  });

  useEffect(() => {
    if (stage) {
      setFormData({
        name: stage.name,
        description: stage.description || "",
        requiredApprovals: stage.requiredApprovals,
        requiresAllApprovals: stage.requiresAllApprovals,
        evaluationCriteria: stage.evaluationCriteria || [],
        isActive: true,
        isDefault: false,
        version: "1.0",
      });
    }
  }, [stage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      onSubmit({ ...formData });
    } finally {
      setTimeout(() => (submittingRef.current = false), 500);
    }
  };

  // Allow SignumGeneralDialog header Save to submit this form
  // Listen the same way as other dialogs via window custom events
  // Listen to window event like ReviewerForm does
  useEffect(() => {
    const handler = () => {
      console.log("StageForm: Event received, submitting...");
      if (!submittingRef.current) {
        submittingRef.current = true;
        try {
          onSubmit({ ...formData });
        } finally {
          setTimeout(() => (submittingRef.current = false), 500);
        }
      }
    };
    const eventName = isFlowForm ? "flow-save" : "stage-save";
    console.log("StageForm: Listening for event:", eventName);
    window.addEventListener(eventName, handler);
    return () => window.removeEventListener(eventName, handler);
  }, [formData, isFlowForm, onSubmit]);

  // stageType removed

  const approvalOptions = [
    { label: "1", value: 1 },
    { label: "2", value: 2 },
    { label: "3", value: 3 },
    { label: "4", value: 4 },
    { label: "5", value: 5 },
  ];

  const handleDelete = () => {
    if (!stage || !onDelete) return;

    // Check if this is a first or last stage (cannot be deleted)
    if (stage.name === "ApplicationSubmitted" || stage.name === "HRApproval") {
      confirmDialog({
        message: t("First and last stages cannot be deleted"),
        header: t("Cannot Delete"),
        icon: "pi pi-exclamation-triangle",
        acceptLabel: t("OK"),
        rejectClassName: "hidden",
      });
      return;
    }

    confirmDialog({
      message: t("Are you sure you want to delete this stage? This action cannot be undone."),
      header: t("Confirm Delete"),
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      acceptLabel: t("Delete"),
      rejectLabel: t("Cancel"),
      accept: () => {
        onDelete(stage.uid);
      },
    });
  };

  if (isFlowForm) {
    return (
      <form id={formId} onSubmit={handleSubmit} className="p-fluid">
        <div className="p-field">
          <label htmlFor="flowName">{t("Flow Name *")}</label>
          <InputText
            id="flowName"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder={t("Enter flow name")}
          />
        </div>

        <div className="p-field">
          <label htmlFor="flowDescription">{t("Description")}</label>
          <InputText
            id="flowDescription"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder={t("Enter flow description")}
          />
        </div>

        <div className="p-field">
          <label htmlFor="flowVersion">{t("Version")}</label>
          <InputText
            id="flowVersion"
            value={formData.version}
            onChange={(e) => setFormData({ ...formData, version: e.target.value })}
            placeholder={t("1.0")}
          />
        </div>

        <div className="p-field-checkbox">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
          />
          <label htmlFor="isActive">{t("Active")}</label>
        </div>

        <div className="p-field-checkbox">
          <input
            type="checkbox"
            id="isDefault"
            checked={formData.isDefault}
            onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
          />
          <label htmlFor="isDefault">{t("Default Flow")}</label>
        </div>

        {/* Footer buttons removed; handled by parent dialog header */}
      </form>
    );
  }

  return (
    <>
      <ConfirmDialog />
      <form id={formId} onSubmit={handleSubmit} className="p-fluid">
        <div className="p-field">
          <label htmlFor="stageName">{t("Stage Name *")}</label>
          <InputText
            id="stageName"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={t("Enter stage name")}
          />
        </div>

        <div className="p-field">
          <label htmlFor="stageDescription">{t("Description")}</label>
          <InputText
            id="stageDescription"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder={t("Enter stage description")}
          />
        </div>

        {/* stageType removed */}

        <div className="p-field">
          <label htmlFor="requiredApprovals">{t("Required Approvals *")}</label>
          <Dropdown
            id="requiredApprovals"
            value={formData.requiredApprovals}
            options={approvalOptions}
            onChange={(e) => setFormData({ ...formData, requiredApprovals: e.value })}
            placeholder={t("Select number of approvals")}
          />
        </div>

        <div className="p-field-checkbox">
          <input
            type="checkbox"
            id="requiresAllApprovals"
            checked={formData.requiresAllApprovals}
            onChange={(e) => setFormData({ ...formData, requiresAllApprovals: e.target.checked })}
          />
          <label htmlFor="requiresAllApprovals">{t("Requires All Approvals")}</label>
        </div>

        <div className="p-field">
          <label htmlFor="evaluationCriteria">{t("Evaluation Criteria")}</label>
          <Chips
            id="evaluationCriteria"
            value={formData.evaluationCriteria}
            onChange={(e) => setFormData({ ...formData, evaluationCriteria: e.value })}
            placeholder={t("Add criteria and press Enter")}
          />
          <small className="p-d-block">{t("Press Enter to add each criterion")}</small>
        </div>

        {/* Delete button - only show if editing and onDelete is provided */}
        {stage && onDelete && (
          <div className="p-field mt-4">
            <Button
              type="button"
              label={t("Delete Stage")}
              icon="pi pi-trash"
              className="p-button-danger p-button-outlined"
              onClick={handleDelete}
            />
          </div>
        )}

        {/* Footer buttons removed; handled by parent dialog header */}
      </form>
    </>
  );
};
