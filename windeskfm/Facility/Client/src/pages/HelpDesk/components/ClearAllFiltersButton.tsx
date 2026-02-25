import React from "react";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

interface ClearAllFiltersButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

/**
 * A single "Clear All Filters" button used across all HelpDesk tables.
 * Clears search filters, column filters, updatedAt range, and resets visible columns.
 */
export const ClearAllFiltersButton = React.memo(function ClearAllFiltersButton({
  onClick,
  disabled = false,
}: ClearAllFiltersButtonProps) {
  const { t } = useTranslation(["common"]);

  return (
    <Button
      icon="pi pi-filter-slash"
      title={t("Clear All Filters")}
      className="p-button-rounded p-button-secondary"
      onClick={onClick}
      disabled={disabled}
    />
  );
});
