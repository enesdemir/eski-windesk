import React, { useCallback, useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import { SourceModule } from "@/Enums/Common/common.enum";
import { MultiSelect } from "primereact/multiselect";

interface Params {
  fieldLabel?: string;
  name: string;
  placeholder: string;
  code?: any;
  setCode?: any;
  control?: any;
  errors?: any;
  data?: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  disabled?: boolean;
  setSelectedIssueRequestTypeKeys?: any;
  sourceModule?: SourceModule;
  selectedIssueRequestTypes?: string[];
}

const CustomEnvironmentIssueRequestType = ({
  fieldLabel,
  name,
  placeholder,
  code,
  setCode,
  control,
  errors,
  data,
  classificationLabel,
  className,
  required,
  disabled,
  setSelectedIssueRequestTypeKeys,
  sourceModule,
  selectedIssueRequestTypes,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const [allClassificationData, setAllClassificationData] = useState<Node[]>([]);

  useEffect(() => {
    getClassification();
  }, [classificationLabel]);

  useEffect(() => {
    filterClassificationData();
  }, [selectedIssueRequestTypes, allClassificationData]);

  const filterClassificationData = () => {
    if (!allClassificationData || allClassificationData.length === 0) {
      setClassificationData([]);
      return;
    }

    let filtered = [...allClassificationData];

    if (selectedIssueRequestTypes && selectedIssueRequestTypes.length > 0) {
      filtered = allClassificationData.filter((item: any) => !selectedIssueRequestTypes.includes(item.code));
    }

    setClassificationData(filtered);
  };

  const getClassification = async () => {
    try {
      const res = await WorkOrderClassificationService.findSelectedClassification({
        label: [classificationLabel],
      });

      let temp =
        res?.data?.root?.children?.[0]?.children?.map((child: Node) => ({
          key: child.key,
          code: child.code,
          name: child.name,
          id: child.id,
          labels: child.labels,
        })) || [];

      setAllClassificationData(temp);
    } catch (error) {
      console.error("Error fetching classification:", error);
      setAllClassificationData([]);
      setClassificationData([]);
    }
  };

  return (
    <>
      {fieldLabel && (
        <h5 className={className} style={{ marginBottom: "0.5em" }}>
          {t(fieldLabel)}
        </h5>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={field.value}
            options={classifationData}
            optionLabel="name"
            optionValue="code"
            onChange={(e: any) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors?.[name]?.message}</p>
    </>
  );
};

export default CustomEnvironmentIssueRequestType;
