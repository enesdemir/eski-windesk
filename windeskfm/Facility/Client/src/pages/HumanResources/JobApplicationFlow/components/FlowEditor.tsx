import React from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { ApprovalStage } from "../types";
import { useTranslation } from "react-i18next";

interface FlowEditorProps {
  stages: ApprovalStage[];
  onAddStageAfter: (stageId: string) => void;
  onEditStage: (stage: ApprovalStage) => void;
  onAddReviewer: (stage: ApprovalStage) => void;
  loading: boolean;
}

export const FlowEditor: React.FC<FlowEditorProps> = ({
  stages,
  onAddStageAfter,
  onEditStage,
  onAddReviewer,
  loading,
}) => {
  const { t } = useTranslation();
  // Compute an ordered list: first = ApplicationSubmitted if exists, last = HRApproval if exists, rest by level
  const first =
    stages.find((s) => s.name === "ApplicationSubmitted") ||
    stages.reduce((min, s) => (s.level < (min?.level ?? Number.MAX_SAFE_INTEGER) ? s : min), stages[0]);
  const last =
    stages.find((s) => s.name === "HRApproval") ||
    stages.reduce((max, s) => (s.level > (max?.level ?? Number.MIN_SAFE_INTEGER) ? s : max), stages[0]);
  const middle = stages.filter((s) => s.uid !== first?.uid && s.uid !== last?.uid).sort((a, b) => a.level - b.level);
  const orderedStages = [first, ...middle, last].filter(Boolean) as ApprovalStage[];

  return (
    <div className="flow-editor">
      <Card title={t("Stage Flow")} className="mb-4">
        <div className="flow-row">
          {orderedStages.map((stage, index) => (
            <div key={stage.uid} className="row-item">
              {/* Node */}
              <div
                className={`node ${stage.name === "ApplicationSubmitted" ? "node-start" : ""} ${stage.name === "HRApproval" ? "node-end" : ""}`}
              >
                <div className="node-circle">
                  <span className="node-initials">{stage.name?.slice(0, 2)}</span>
                </div>
                <div className="node-label">{t(stage.name)}</div>
                <div className="node-actions">
                  <Button
                    icon="pi pi-pencil"
                    className="p-button-text p-button-sm"
                    tooltip={t("Edit Stage")}
                    onClick={() => onEditStage(stage)}
                  />
                  <Button
                    icon="pi pi-users"
                    className="p-button-text p-button-sm"
                    tooltip={t("Manage Reviewers")}
                    onClick={() => onAddReviewer(stage)}
                  />
                </div>
              </div>

              {/* Connector with add button (between nodes only, not after last) */}
              {index < orderedStages.length - 1 && (
                <div className="h-connector">
                  <div className="h-line" />
                  <Button
                    icon="pi pi-plus"
                    className="p-button-rounded p-button-sm add-button"
                    tooltip={t("Add Stage Between")}
                    onClick={() => onAddStageAfter(stage.uid)}
                  />
                  <div className="h-arrow" />
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <style jsx>{`
        .flow-row {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          overflow-x: auto;
          padding: 0.75rem 0.5rem;
          scrollbar-width: thin;
        }
        .row-item {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .node {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 150px;
        }
        .node-circle {
          width: 76px;
          height: 76px;
          border-radius: 50%;
          /* Fallback chain ensures non-start/end nodes never appear white */
          background: linear-gradient(
            135deg,
            var(--primary-500, var(--primary-color, var(--blue-500))) 0%,
            var(--primary-600, var(--primary-color, var(--blue-600))) 100%
          );
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.95rem;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
          border: 2px solid rgba(255, 255, 255, 0.2);
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            filter 0.18s ease;
        }
        .node-start .node-circle {
          background: linear-gradient(135deg, var(--blue-400) 0%, var(--blue-600) 100%);
        }
        .node-end .node-circle {
          background: linear-gradient(135deg, var(--teal-400) 0%, var(--teal-600) 100%);
        }
        .node-circle:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.16);
          filter: brightness(1.03);
        }
        .node-label {
          margin-top: 0.5rem;
          font-weight: 600;
          color: var(--text-color);
        }
        .node-meta {
          margin-top: 0.25rem;
          display: flex;
          gap: 0.25rem;
        }
        .node-actions {
          margin-top: 0.35rem;
          display: flex;
          gap: 0.25rem;
        }

        .h-connector {
          position: relative;
          width: clamp(100px, 12vw, 160px);
          height: 2px;
          background: linear-gradient(90deg, var(--surface-200), var(--surface-400));
          display: flex;
          align-items: center;
          justify-content: center;
        }
        /* Add button with soft primary tint and focus ring */
        .h-connector .add-button {
          transform: translateY(-50%);
          background: var(--primary-500, #3b82f6);
          border: none;
          color: #fff;
          box-shadow: 0 4px 14px rgba(59, 130, 246, 0.25);
          outline: 6px solid rgba(59, 130, 246, 0.08);
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            outline-color 0.18s ease;
        }
        .h-connector .add-button .p-button-icon {
          color: #fff;
        }
        .h-connector .add-button:hover,
        .h-connector .add-button:focus-visible {
          transform: translateY(-50%) scale(1.06);
          box-shadow: 0 10px 24px rgba(59, 130, 246, 0.35);
          outline-color: rgba(59, 130, 246, 0.14);
        }
        .h-connector .h-arrow {
          position: absolute;
          right: -6px;
          width: 0;
          height: 0;
          border-top: 6px solid transparent;
          border-bottom: 6px solid transparent;
          border-left: 8px solid var(--surface-border);
        }

        @media (max-width: 768px) {
          .node {
            min-width: 120px;
          }
        }
      `}</style>
    </div>
  );
};
