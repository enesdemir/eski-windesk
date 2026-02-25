import { Dropdown } from "primereact/dropdown";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import ClassificationsService from "../../../services/workorderclassifications";
interface BudgetTypeDropdownProps {
  onChange: (value: any) => void;
  optionsData?: any[];
}

export const BudgetTypeDropdown = ({ onChange, optionsData }: BudgetTypeDropdownProps) => {
  const { t } = useTranslation(["common"]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<any>(null);

  return (
    <div className="col-4 p-0 mb-4">
      <Dropdown
        value={selectedType}
        onChange={(e) => {
          setSelectedType(e.value);
          onChange(e.value);
        }}
        options={
          loading
            ? [{ name: t("Loading..."), code: null }]
            : optionsData && optionsData.length > 0
              ? optionsData
              : [{ name: t("No Data"), code: null }]
        }
        optionLabel="name"
        editable
        placeholder={t("Select a Budget Type")}
        className="w-full"
      />
    </div>
  );
};
