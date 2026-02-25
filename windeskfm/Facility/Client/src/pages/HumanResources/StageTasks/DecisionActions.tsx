import React from "react";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

interface DecisionActionsProps {
  onApprove: () => void;
  onReject: () => void;
}

export function DecisionActions({ onApprove, onReject }: DecisionActionsProps) {
  const { t } = useTranslation();
  return (
    <div className="flex gap-2">
      <Button label={t("Approve")} icon="pi pi-check" onClick={onApprove} />
      <Button label={t("Reject")} icon="pi pi-times" severity="danger" onClick={onReject} />
    </div>
  );
}
