import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useEmployeeCompaniesQuery } from "@/graphql/queries/employee/company.queries.general.hooks";
import { EmployeeCompaniesQuery } from "@/graphql/types/employee.generalTypes";
import useToast from "@hooks/useToast";

interface Params {
  control: any;
  name: string;
  fieldLabel?: string;
  placeholder?: string;
  errors?: any;
  data?: any;
  className?: string;
  required?: string;
  selectedCompany?: any;
  setSelectedCompany?: (company: any) => void;
  onChange?: (selectedValue: any) => void;
  showLabel?: boolean; // New prop to control label display
  disabled?: boolean;
}

interface CompanyOption {
  uid: string;
  name: string;
  Logo?: {
    url?: string | null;
  } | null;
}

const CustomCompanyDropdown = ({
  control,
  name,
  fieldLabel = "Company",
  placeholder = "Select Company",
  errors,
  data,
  className = "",
  required = "",
  selectedCompany,
  setSelectedCompany,
  onChange,
  showLabel = false,
  disabled = false
}: Params) => {
  const [companyOptions, setCompanyOptions] = useState<CompanyOption[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const { data: companiesData, loading: companiesLoading, error: companiesError } = useEmployeeCompaniesQuery({
    variables: {
      where: {
        isDeleted: false,
        // Add any filters if needed
      },
    },
  });

  useEffect(() => {
    if (companiesData?.companies) {
      // Add "None" option at the beginning
      const noneOption: CompanyOption = {
        uid: "",
        name: t("None"),
      };
      
      const formattedOptions: CompanyOption[] = [
        noneOption,
        ...companiesData.companies.map((company) => ({
          uid: company.uid ?? "",
          name: company.name,
          Logo: company.Logo,
        })),
      ];
      
      setCompanyOptions(formattedOptions);
    }
  }, [companiesData, t]);

  useEffect(() => {
    if (companiesError) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to load companies"),
        life: 3000,
      });
    }
  }, [companiesError, toast, t]);

  // Custom option template to show company logo if available
  const optionTemplate = (option: CompanyOption) => {
    if (!option) return null;
    
    return (
      <div className="flex align-items-center gap-2">
        {option.Logo?.url && option.uid !== "" && (
          <img
            src={option.Logo.url}
            alt={option.name}
            style={{
              width: "24px",
              height: "24px",
              objectFit: "cover",
              borderRadius: "4px",
            }}
          />
        )}
        <span>{option.name}</span>
      </div>
    );
  };

  // Value template for selected item
  const valueTemplate = (option: CompanyOption) => {
    if (!option) return placeholder;
    
    return (
      <div className="flex align-items-center gap-2">
        {option.Logo?.url && option.uid !== "" && (
          <img
            src={option.Logo.url}
            alt={option.name}
            style={{
              width: "20px",
              height: "20px",
              objectFit: "cover",
              borderRadius: "4px",
            }}
          />
        )}
        <span>{option.name}</span>
      </div>
    );
  };

  return (
    <>
      {showLabel && (
        <h5
          className={`text-sm font-medium line-height-1 ${className} ${required ? "required" : ""}`}
          style={{ marginBottom: "0.5em" }}
        >
          {fieldLabel} {required && "*"}
        </h5>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
            <Dropdown
            value={field.value || ""}
            options={companyOptions}
            optionLabel="name"
            optionValue="uid"
            onChange={(e) => {
              field.onChange(e.value);
              if (onChange) {
                const selectedCompany = companyOptions.find(company => company.uid === e.value);
                onChange(selectedCompany);
              }
              if (setSelectedCompany) {
                const selectedCompany = companyOptions.find(company => company.uid === e.value);
                setSelectedCompany(selectedCompany);
              }
            }}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            className={required ? "required" : ""}
            showClear={true}
            disabled={companiesLoading || disabled}
            emptyMessage={t("No companies found")}
            itemTemplate={optionTemplate}
            valueTemplate={valueTemplate}
            filter
            filterBy="name"
            filterPlaceholder={t("Search companies...")}
          />
        )}
      />
      {showLabel && errors && errors[name] && (
        <p style={{ color: "red" }}>
          {errors[name]?.message}
        </p>
      )}
    </>
  );
};

export default CustomCompanyDropdown;